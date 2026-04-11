'use client';

import { Sparkle } from '@phosphor-icons/react';
import { Box, Heading, Text, VStack, HStack, Badge } from '@sinachi/ui';

export function SinachiAILanding() {
  return (
    <VStack gap={6} className="max-w-2xl pb-10">
      <HStack gap={3} align="center">
        <Box className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
          <Sparkle size={28} weight="fill" />
        </Box>
        <VStack gap={0}>
          <HStack gap={2} align="center">
            <Heading size="4" as="h1" className="font-bold tracking-tight">
              Sinachi AI
            </Heading>
            <Badge variant="accent" className="py-0.5 px-2">
              Premium
            </Badge>
          </HStack>
          <Text variant="sm" className="text-text-muted/70">
            Clinical-grade assistance — available on Premium plans.
          </Text>
        </VStack>
      </HStack>
      <Box className="rounded-2xl border border-border/60 bg-surface/60 p-6">
        <Text variant="md" className="text-text-muted/80 leading-relaxed">
          This workspace will connect to Sinachi AI for triage hints, visit summaries, and
          policy-safe suggestions. Wire your backend and entitlement checks here.
        </Text>
      </Box>
    </VStack>
  );
}
