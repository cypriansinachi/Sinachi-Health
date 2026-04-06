import { Heading, Text, VStack } from '@sinachi/ui';
import { PERSONA_CONFIG, type Persona } from '@/types/portal';

interface PersonaPlaceholderProps {
  persona: Persona;
}

export function PersonaPlaceholder({ persona }: PersonaPlaceholderProps) {
  const { label } = PERSONA_CONFIG[persona];
  return (
    <VStack gap={4} py={8} className="max-w-xl">
      <Heading size="4" as="h1" className="font-extrabold tracking-tight text-foreground">
        {label} workspace
      </Heading>
      <Text variant="caption" className="text-text-muted/70 leading-relaxed">
        This dashboard is scaffolded for the {label.toLowerCase()} experience. Replace this placeholder with
        role-specific workflows, data hooks, and telemedicine tools as you build out the product.
      </Text>
    </VStack>
  );
}
