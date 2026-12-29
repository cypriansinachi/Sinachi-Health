'use client';

import { Warning, ShieldWarning, StackSimple, CircleNotch } from '@phosphor-icons/react';
import { VStack, Text, Heading, Flex, Box, Button } from '@sinachi/ui';

export function PortalLoading() {
  return (
    <Flex align="center" justify="center" className="min-h-[400px] w-full">
      <VStack align="center" gap={4}>
        <CircleNotch size={32} className="text-brand-primary animate-spin" />
        <Text variant="caption" className="text-text-muted/60 font-semibold">
          Loading your workspace...
        </Text>
      </VStack>
    </Flex>
  );
}

export function PortalEmpty({ message }: { message?: string }) {
  return (
    <Flex align="center" justify="center" className="min-h-[400px] w-full">
      <VStack align="center" gap={4} className="max-w-sm text-center">
        <Box className="w-14 h-14 rounded-xl bg-surface border border-border/40 flex items-center justify-center">
          <StackSimple size={28} className="text-text-muted/30" />
        </Box>
        <Heading size="6" className="font-semibold text-foreground/80">
          Nothing here yet
        </Heading>
        <Text variant="caption" className="text-text-muted/50 leading-relaxed">
          {message ?? 'No data available for this workspace. Check back later or contact support.'}
        </Text>
      </VStack>
    </Flex>
  );
}

export function PortalError({ error, onRetry }: { error: string; onRetry?: () => void }) {
  return (
    <Flex align="center" justify="center" className="min-h-[400px] w-full">
      <VStack align="center" gap={4} className="max-w-sm text-center">
        <Box className="w-14 h-14 rounded-xl bg-error/5 border border-error/10 flex items-center justify-center">
          <Warning size={28} className="text-error/60" />
        </Box>
        <Heading size="6" className="font-semibold text-foreground/80">
          Something went wrong
        </Heading>
        <Text variant="caption" className="text-text-muted/50 leading-relaxed">
          {error}
        </Text>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )}
      </VStack>
    </Flex>
  );
}

export function PortalDenied({ reason }: { reason?: string }) {
  return (
    <Flex align="center" justify="center" className="min-h-[400px] w-full">
      <VStack align="center" gap={4} className="max-w-sm text-center">
        <Box className="w-14 h-14 rounded-xl bg-warning/5 border border-warning/10 flex items-center justify-center">
          <ShieldWarning size={28} className="text-warning/60" />
        </Box>
        <Heading size="6" className="font-semibold text-foreground/80">
          Access denied
        </Heading>
        <Text variant="caption" className="text-text-muted/50 leading-relaxed">
          {reason ?? 'You do not have permission to view this workspace. Contact your administrator for access.'}
        </Text>
      </VStack>
    </Flex>
  );
}
