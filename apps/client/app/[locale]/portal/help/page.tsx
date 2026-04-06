import { Heading, Text, VStack } from '@sinachi/ui';

export default function PortalHelpPage() {
  return (
    <VStack gap={3} py={6}>
      <Heading size="4" as="h1" className="font-extrabold text-foreground">
        Support center
      </Heading>
      <Text variant="caption" className="text-text-muted/70 max-w-md">
        Help articles, contact options, and escalation paths will be added here.
      </Text>
    </VStack>
  );
}
