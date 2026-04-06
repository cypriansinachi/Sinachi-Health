import { Heading, Text, VStack } from '@sinachi/ui';

export default function PortalProfilePage() {
  return (
    <VStack gap={3} py={6}>
      <Heading size="4" as="h1" className="font-extrabold text-foreground">
        My profile
      </Heading>
      <Text variant="caption" className="text-text-muted/70 max-w-md">
        Profile details and identity verification status will appear here.
      </Text>
    </VStack>
  );
}
