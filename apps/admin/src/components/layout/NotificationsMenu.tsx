import { Bell } from '@phosphor-icons/react';
import {
  Box,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  HStack,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import { useAdminStore } from '../../store/adminStore';
import { formatRelative } from '../../lib/format';
import { useNavigate } from '../../lib/params';
import { menuContentClass } from '../../lib/styles';
import { IconButton } from '../shared/IconButton';

export function NotificationsMenu() {
  const notifications = useAdminStore((s) => s.notifications);
  const markRead = useAdminStore((s) => s.markNotificationRead);
  const markAllRead = useAdminStore((s) => s.markAllNotificationsRead);
  const navigate = useNavigate();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
          <Bell size={18} aria-hidden />
          {unread > 0 && (
            <Box
              as="span"
              aria-hidden
              className="absolute right-2 top-2 size-2 rounded-full bg-brand-accent ring-2 ring-background"
            />
          )}
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={cn(menuContentClass, 'w-[340px] max-w-[calc(100vw-24px)] p-0')}>
        <HStack justify="between" px={4} className="h-11 border-b border-border/60">
          <Text as="span" variant="sm" className="font-medium text-foreground">
            Notifications
          </Text>
          <button
            type="button"
            onClick={markAllRead}
            disabled={unread === 0}
            className="text-xs font-medium text-brand-primary hover:underline disabled:cursor-default disabled:text-text-muted disabled:no-underline"
          >
            Mark all read
          </button>
        </HStack>
        <Box p={1}>
          {notifications.map((n) => (
            <DropdownMenuItem
              key={n.id}
              onSelect={() => {
                markRead(n.id);
                navigate(n.section);
              }}
              className="items-start gap-3 rounded-lg px-3 py-2.5 text-sm font-normal tracking-normal focus:bg-surface-muted focus:text-foreground"
            >
              <Box
                as="span"
                aria-hidden
                className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-brand-primary')}
              />
              <VStack gap={0.5} className="min-w-0 flex-1">
                <Text as="span" variant="sm" className={cn('text-foreground', !n.read && 'font-medium')}>
                  {n.title}
                </Text>
                <Text as="span" variant="xs" className="text-text-muted">
                  {n.body}
                </Text>
                <Text as="span" variant="xs" className="text-text-muted">
                  {formatRelative(n.at)}
                </Text>
              </VStack>
            </DropdownMenuItem>
          ))}
        </Box>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
