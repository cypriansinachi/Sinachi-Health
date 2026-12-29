import type { ReactNode } from 'react';
import { CaretRight } from '@phosphor-icons/react';
import { HStack, Text, VStack, cn } from '@sinachi/ui';

interface ListRowProps {
  title: ReactNode;
  subtitle?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
}

/** A row inside a divided list. Renders a native button when interactive. */
export function ListRow({ title, subtitle, leading, trailing, onClick }: ListRowProps) {
  const content = (
    <>
      {leading}
      <VStack gap={0.5} className="min-w-0 flex-1">
        <Text as="span" variant="sm" className="line-clamp-2 text-foreground">
          {title}
        </Text>
        {subtitle && (
          <Text as="span" variant="xs" className="truncate text-text-muted">
            {subtitle}
          </Text>
        )}
      </VStack>
      {trailing && (
        <HStack gap={3} className="shrink-0">
          {trailing}
        </HStack>
      )}
      {onClick && <CaretRight size={14} aria-hidden className="shrink-0 text-text-muted/60 group-hover:text-text-medium" />}
    </>
  );
  const rowClass = cn('group w-full text-left', onClick && 'transition-colors hover:bg-surface-muted/50');
  return onClick ? (
    <HStack asChild gap={3} px={{ initial: 4, lg: 5 }} py={3} className={rowClass}>
      <button type="button" onClick={onClick}>
        {content}
      </button>
    </HStack>
  ) : (
    <HStack gap={3} px={{ initial: 4, lg: 5 }} py={3} className={rowClass}>
      {content}
    </HStack>
  );
}

export function ListGroup({ children }: { children: ReactNode }) {
  return (
    <VStack gap={0} className="divide-y divide-border/60">
      {children}
    </VStack>
  );
}
