import type { ReactNode } from 'react';
import { Box, DialogDescription, DialogTitle, Grid, HStack, VStack } from '@sinachi/ui';

export function DialogHead({ title, description, aside }: { title: string; description: string; aside?: ReactNode }) {
  return (
    <VStack gap={1.5} px={5} pt={5} pb={4} pr={12} className="border-b border-border/60">
      <HStack gap={2} wrap="wrap">
        <DialogTitle className="text-base font-semibold leading-6 tracking-normal">{title}</DialogTitle>
        {aside}
      </HStack>
      <DialogDescription>{description}</DialogDescription>
    </VStack>
  );
}

export function DialogBody({ children }: { children: ReactNode }) {
  return (
    <VStack gap={5} p={5} className="max-h-[65vh] overflow-y-auto">
      {children}
    </VStack>
  );
}

export function DialogFoot({ children, start }: { children: ReactNode; start?: ReactNode }) {
  return (
    <HStack
      direction={{ initial: 'col-reverse', sm: 'row' }}
      align={{ initial: 'stretch', sm: 'center' }}
      justify="between"
      gap={3}
      px={5}
      py={3.5}
      className="border-t border-border/60 bg-surface-muted/40"
    >
      <Box className="min-w-0 text-sm text-text-muted">{start}</Box>
      <HStack gap={2} justify="end" wrap="wrap">
        {children}
      </HStack>
    </HStack>
  );
}

export function DetailList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <Grid as="dl" cols={{ initial: 1, sm: 2 }} gapX={6} gapY={4}>
      {items.map((item) => (
        <VStack key={item.label} gap={0.5} className="min-w-0">
          <Box as="dt" className="text-xs text-text-muted">
            {item.label}
          </Box>
          <Box as="dd" className="truncate text-sm text-foreground">
            {item.value}
          </Box>
        </VStack>
      ))}
    </Grid>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return (
    <Box as="h3" className="text-sm font-medium text-foreground">
      {children}
    </Box>
  );
}
