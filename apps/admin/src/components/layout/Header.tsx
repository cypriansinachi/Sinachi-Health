import { List } from '@phosphor-icons/react';
import {
  Box,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  HStack,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import { GlobalSearch } from './GlobalSearch';
import { NotificationsMenu } from './NotificationsMenu';
import { NAV_ITEMS } from './nav-config';
import { ThemeToggle } from '../theme/ThemeToggle';
import { IconButton } from '../shared/IconButton';
import { Avatar } from '../shared/Avatar';
import { CURRENT_ADMIN } from '../../data/team';
import { useNavigate, useSection } from '../../lib/params';
import { useSessionStore } from '../../lib/session';
import { menuContentClass, menuItemClass } from '../../lib/styles';

export function Header({ onOpenNav }: { onOpenNav: () => void }) {
  const section = useSection();
  const user = useSessionStore((s) => s.session?.user);
  const signOut = useSessionStore((s) => s.signOut);
  const admin = { name: user?.name ?? CURRENT_ADMIN.name, email: user?.email ?? CURRENT_ADMIN.email };
  const navigate = useNavigate();
  const current = NAV_ITEMS.find((item) => item.id === section);

  return (
    <HStack
      as="header"
      gap={2}
      px={{ initial: 3, md: 6 }}
      className="sticky top-0 z-40 h-14 min-h-14 border-b border-border/60 bg-background"
    >
      <IconButton onClick={onOpenNav} aria-label="Open navigation" className="md:hidden">
        <List size={20} />
      </IconButton>

      <HStack gap={2} className="hidden min-w-0 lg:flex">
        <Text as="span" variant="sm" className="text-text-muted">
          Admin
        </Text>
        <Text as="span" variant="sm" className="text-text-muted/60" aria-hidden>
          /
        </Text>
        <Text as="span" variant="sm" className="truncate font-medium text-foreground">
          {current?.label}
        </Text>
      </HStack>

      <Box className="min-w-0 flex-1 md:ml-auto md:max-w-[380px]">
        <GlobalSearch />
      </Box>

      <HStack gap={0.5} className="shrink-0">
        <ThemeToggle />
        <NotificationsMenu />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Box asChild className="ml-1 rounded-full">
              <button type="button" aria-label="Account menu">
                <Avatar name={admin.name} />
              </button>
            </Box>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={cn(menuContentClass, 'w-60')}>
            <VStack gap={0} px={2.5} py={2}>
              <Text as="span" variant="sm" className="font-medium text-foreground">
                {admin.name}
              </Text>
              <Text as="span" variant="xs" className="truncate text-text-muted">
                {admin.email}
              </Text>
            </VStack>
            <DropdownMenuSeparator />
            <DropdownMenuItem className={menuItemClass} onSelect={() => navigate('settings')}>
              Account settings
            </DropdownMenuItem>
            <DropdownMenuItem className={menuItemClass} onSelect={() => navigate('system')}>
              Audit log
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className={menuItemClass} onSelect={signOut}>
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </HStack>
    </HStack>
  );
}
