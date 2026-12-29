import type { ReactNode } from 'react';
import { Check } from '@phosphor-icons/react';
import { Box, Button, Grid, Heading, HStack, Text, VStack } from '@sinachi/ui';
import { surfaceClass } from './Page';

interface SettingsBlockProps {
  title: string;
  description: string;
  children: ReactNode;
  /** Omit to render without a save footer (changes apply immediately). */
  onSave?: () => void;
  dirty?: boolean;
  saved?: boolean;
}

/** Two-column settings row: explanation on the left, a card with the controls on the right. */
export function SettingsBlock({ title, description, children, onSave, dirty = false, saved = false }: SettingsBlockProps) {
  return (
    <Grid cols={{ initial: 1, lg: 3 }} gap={{ initial: 3, lg: 8 }}>
      <VStack gap={1} className="lg:pt-1">
        <Heading as="h2" size="6" className="text-sm font-medium">
          {title}
        </Heading>
        <Text variant="sm" className="text-text-muted">
          {description}
        </Text>
      </VStack>
      <VStack gap={0} className={`${surfaceClass} min-w-0 overflow-hidden lg:col-span-2`}>
        <Box p={5}>{children}</Box>
        {onSave && (
          <HStack justify="end" gap={3} px={5} py={3} className="border-t border-border/60 bg-surface-muted/40">
            {saved && !dirty && (
              <HStack gap={1.5} role="status" className="text-success">
                <Check size={14} weight="bold" aria-hidden />
                <Text as="span" variant="sm" className="text-success">
                  Saved
                </Text>
              </HStack>
            )}
            <Button size="sm" variant={dirty ? 'primary' : 'outline'} onClick={onSave} disabled={!dirty}>
              Save changes
            </Button>
          </HStack>
        )}
      </VStack>
    </Grid>
  );
}
