import type { ReactNode } from 'react';
import { Text, VStack } from '@sinachi/ui';

export function Field({ htmlFor, label, hint, children }: { htmlFor: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <VStack gap={1.5} className="min-w-0">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {hint && (
        <Text variant="xs" className="text-text-muted">
          {hint}
        </Text>
      )}
    </VStack>
  );
}
