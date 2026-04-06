import { Heading, Text, VStack } from '@sinachi/ui';

export default function PortalSettingsPage() {
  return (
    <VStack gap={3} py={6}>
      <Heading size="4" as="h1" className="font-extrabold text-foreground">
        General settings
      </Heading>
      <Text variant="caption" className="text-text-muted/70 max-w-md">
        Account and application preferences will live here.
      </Text>
    </VStack>
  );
}
