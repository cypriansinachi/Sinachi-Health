import { Star } from '@phosphor-icons/react';
import { HStack, Text } from '@sinachi/ui';
import { groupThousands } from '../../lib/format';
import type { Provider } from '../../data/types';

export function Rating({ provider }: { provider: Provider }) {
  if (provider.reviews === 0) {
    return (
      <Text as="span" variant="sm" className="text-text-muted">
        New
      </Text>
    );
  }
  return (
    <HStack gap={1.5}>
      <Star size={13} weight="fill" aria-hidden className="text-warning" />
      <Text as="span" variant="sm" className="tabular-nums text-foreground">
        {provider.rating.toFixed(1)}
      </Text>
      <Text as="span" variant="xs" className="tabular-nums text-text-muted">
        ({groupThousands(provider.reviews)})
      </Text>
    </HStack>
  );
}

