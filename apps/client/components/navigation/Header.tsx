"use client";

import { useEffect, useRef, useState } from 'react';
import {
  MagnifyingGlass,
  Bell,
  ChatTeardropText,
  Translate,
  Sparkle,
  List,
  X,
} from '@phosphor-icons/react';
import { Button, Text, Flex, HStack, Box, Spacer } from '@sinachi/ui';
import { Breadcrumbs } from './Breadcrumbs';
import { ThemeToggle } from '../theme/ThemeToggle';
import { useSidebarStore } from '../../store/sidebarStore';
import { portalNotifications, type PortalNotificationTone } from '@/lib/mocks/notifications';

function IconButton({
  title,
  onClick,
  className = '',
  children,
}: {
  title: string;
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="none"
      title={title}
      onClick={onClick}
      className={`w-9 h-9 flex items-center justify-center rounded-lg text-text-muted/60 hover:text-brand-primary hover:bg-brand-primary/8 transition-all ${className}`}
    >
      {children}
    </Button>
  );
}

export function Header() {
  const { toggleMobile } = useSidebarStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement | null>(null);
  const unreadCount = portalNotifications.filter((notification) => !notification.read).length;

  useEffect(() => {
    if (!notificationsOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (notificationsRef.current?.contains(event.target as Node)) return;
      setNotificationsOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setNotificationsOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [notificationsOpen]);

  return (
    <Box as="header" className="h-[52px] min-h-[52px] border-b border-border/60 bg-background/80 backdrop-blur-md flex items-center px-3 sm:px-5 sticky top-0 z-85 transition-all duration-300">
      {/* Mobile menu toggle */}
      <Button
        variant="ghost"
        size="none"
        onClick={toggleMobile}
        className="lg:hidden p-1.5 hover:bg-brand-primary/8 rounded-lg transition-all text-text-muted/60 hover:text-brand-primary mr-2"
      >
        <List size={20} weight="bold" />
      </Button>

      {/* Breadcrumbs — visible on sm+ */}
      <Box className="hidden sm:block">
        <Breadcrumbs />
      </Box>

      <Spacer flex />

      {/* Desktop search bar */}
      <HStack
        px={4}
        py={1.5}
        className="hidden lg:flex bg-surface/30 hover:bg-surface/50 rounded-xl border border-border/50 transition-all min-w-[320px] xl:min-w-[400px] group mr-4"
      >
        <MagnifyingGlass
          size={15}
          className="mr-2 text-text-muted/40 group-focus-within:text-brand-primary transition-colors shrink-0"
        />
        <input
          type="text"
          placeholder="Search with Sinachi AI..."
          className="bg-transparent border-none outline-none w-full text-xs font-medium text-foreground placeholder:text-text-muted/40 tracking-tight"
        />
        <Sparkle
          size={12}
          className="text-brand-accent ml-1 opacity-50 group-hover:opacity-100 transition-opacity shrink-0"
        />
      </HStack>

      {/* Mobile search toggle — visible below lg */}
      <IconButton
        title="Search"
        onClick={() => setSearchOpen((v) => !v)}
        className="lg:hidden"
      >
        {searchOpen ? <X size={17} /> : <MagnifyingGlass size={17} />}
      </IconButton>

      {/* Action icons */}
      <HStack gap={0.5} className="ml-1">
        <IconButton title="Language" className="hidden sm:flex">
          <Translate size={17} />
        </IconButton>

        <Box className="scale-[0.82] origin-center">
          <ThemeToggle />
        </Box>

        <Box className="relative" ref={notificationsRef}>
          <IconButton
            title="Notifications"
            onClick={() => setNotificationsOpen((value) => !value)}
          >
            <Bell size={17} />
          </IconButton>
          {unreadCount > 0 && (
            <Flex
              align="center"
              justify="center"
              className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 bg-brand-accent text-white text-9xs font-bold rounded-full border-[1.5px] border-background pointer-events-none"
            >
              <Text as="span" variant="micro" className="text-white font-bold leading-none">
                {unreadCount}
              </Text>
            </Flex>
          )}

          {notificationsOpen && (
            <Box className="absolute right-0 top-[calc(100%+10px)] z-120 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border bg-background shadow-premium animate-in fade-in zoom-in-95 slide-in-from-top-1 duration-200">
              <Box className="border-b border-border/60 px-4 py-3">
                <HStack justify="between" align="center">
                  <Box>
                    <Text variant="xs" weight="bold" className="uppercase tracking-widest text-text-muted/50">
                      Notifications
                    </Text>
                    <Text variant="micro" className="mt-1 text-text-muted/50">
                      {unreadCount} unread update{unreadCount === 1 ? '' : 's'}
                    </Text>
                  </Box>
                  <Box className="rounded-full bg-brand-primary/10 px-2 py-1">
                    <Text variant="micro" weight="black" className="text-brand-primary">
                      {portalNotifications.length}
                    </Text>
                  </Box>
                </HStack>
              </Box>

              <Box className="max-h-[360px] overflow-y-auto p-2 custom-scrollbar">
                {portalNotifications.map((notification) => (
                  <Box
                    key={notification.id}
                    className="rounded-xl px-3 py-3 transition-colors hover:bg-surface/70"
                  >
                    <HStack align="start" gap={3}>
                      <Box className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${notificationToneClass(notification.tone)}`} />
                      <Box className="min-w-0 flex-1">
                        <HStack align="center" justify="between" gap={3}>
                          <Text variant="sm" weight="black" className="truncate text-foreground">
                            {notification.title}
                          </Text>
                          {!notification.read && (
                            <Box className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent" />
                          )}
                        </HStack>
                        <Text variant="xs" className="mt-1 leading-relaxed text-text-muted/65">
                          {notification.body}
                        </Text>
                        <Text variant="micro" weight="bold" className="mt-2 text-text-muted/40">
                          {formatNotificationTime(notification.createdAt)}
                        </Text>
                      </Box>
                    </HStack>
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Box>

        <IconButton title="Messages" className="hidden sm:flex">
          <ChatTeardropText size={17} />
        </IconButton>
      </HStack>

      {/* Mobile search overlay */}
      {searchOpen && (
        <Box className="absolute left-0 right-0 top-full border-b border-border/60 bg-background/95 backdrop-blur-md px-3 py-2.5 lg:hidden z-80 animate-in slide-in-from-top-1 duration-200">
          <HStack
            px={3}
            py={2}
            className="bg-surface/40 rounded-xl border border-border/50 group w-full"
          >
            <MagnifyingGlass
              size={15}
              className="mr-2 text-text-muted/40 group-focus-within:text-brand-primary transition-colors shrink-0"
            />
            <input
              type="text"
              placeholder="Search with Sinachi AI..."
              autoFocus
              className="bg-transparent border-none outline-none w-full text-xs font-medium text-foreground placeholder:text-text-muted/40 tracking-tight"
            />
            <Sparkle
              size={12}
              className="text-brand-accent ml-1 opacity-50 shrink-0"
            />
          </HStack>
        </Box>
      )}
    </Box>
  );
}

function notificationToneClass(tone: PortalNotificationTone) {
  if (tone === 'appointment') return 'bg-brand-primary';
  if (tone === 'care') return 'bg-success';
  if (tone === 'marketplace') return 'bg-brand-accent';
  if (tone === 'message') return 'bg-info';
  return 'bg-text-muted/35';
}

function formatNotificationTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
