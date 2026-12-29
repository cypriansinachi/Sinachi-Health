import { Logo, Box, HStack, Text, VStack, cn } from '@sinachi/ui';
import { NAV_GROUPS } from './nav-config';
import { useNavigate, useSection, type SectionId } from '../../lib/params';
import { services } from '../../data/system';

/** Brand row, grouped navigation and a quiet system-status footer. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const section = useSection();
  const navigate = useNavigate();
  const go = (id: SectionId) => {
    navigate(id);
    onNavigate?.();
  };

  const degraded = services.filter((s) => s.status !== 'operational').length;

  return (
    <VStack gap={0} className="h-full min-h-0">
      <HStack gap={2.5} px={4} className="h-14 shrink-0 border-b border-border/60">
        <Logo size={24} variant="icon" aria-hidden />
        <HStack gap={1.5} align="baseline">
          <Text as="span" variant="sm" className="font-semibold text-foreground">
            Sinachi Health
          </Text>
          <Text as="span" variant="xs" className="text-text-muted">
            Admin
          </Text>
        </HStack>
      </HStack>

      <Box as="nav" aria-label="Main" p={3} className="min-h-0 flex-1 overflow-y-auto">
        <VStack as="ul" gap={5} pt={2} className="list-none">
          {NAV_GROUPS.map((group) => (
            <VStack as="li" key={group.title} gap={1}>
              <Text as="span" variant="xs" className="px-3 pb-1 font-medium text-text-muted">
                {group.title}
              </Text>
              <VStack as="ul" gap={0.5} className="list-none">
                {group.items.map((item) => {
                  const active = item.id === section;
                  const Icon = item.icon;
                  return (
                    <Box as="li" key={item.id}>
                      <HStack
                        asChild
                        gap={3}
                        px={3}
                        className={cn(
                          'group h-9 w-full rounded-lg text-left text-sm transition-colors',
                          active
                            ? 'bg-surface-muted font-medium text-foreground'
                            : 'text-text-medium hover:bg-surface-muted/70 hover:text-foreground',
                        )}
                      >
                        <button type="button" aria-current={active ? 'page' : undefined} onClick={() => go(item.id)}>
                          <Icon
                            size={18}
                            weight={active ? 'fill' : 'regular'}
                            className={cn(
                              'shrink-0 transition-colors',
                              active ? 'text-brand-primary' : 'text-text-muted group-hover:text-text-medium',
                            )}
                            aria-hidden
                          />
                          {item.label}
                        </button>
                      </HStack>
                    </Box>
                  );
                })}
              </VStack>
            </VStack>
          ))}
        </VStack>
      </Box>

      <Box p={3} className="shrink-0 border-t border-border/60">
        <HStack
          asChild
          gap={2.5}
          px={3}
          className="h-9 w-full rounded-lg text-left text-xs text-text-muted transition-colors hover:bg-surface-muted/70 hover:text-foreground"
        >
          <button type="button" onClick={() => go('system')}>
            <Box
              as="span"
              aria-hidden
              className={cn('size-2 shrink-0 rounded-full', degraded ? 'bg-warning' : 'bg-success')}
            />
            {degraded ? `${degraded} service degraded` : 'All systems operational'}
          </button>
        </HStack>
      </Box>
    </VStack>
  );
}
