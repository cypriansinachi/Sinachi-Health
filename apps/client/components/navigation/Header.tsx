"use client";

import * as React from 'react';
import {
  ArrowRight,
  Bell,
  List,
  MagnifyingGlass,
  Sparkle,
  X,
} from '@phosphor-icons/react';
import {
  Box,
  HStack,
  Logo,
  Spacer,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import { Breadcrumbs } from './Breadcrumbs';
import { ThemeToggle } from '../theme/ThemeToggle';
import { useSidebarStore } from '../../store/sidebarStore';
import { usePortalNavigation } from './usePortalNavigation';
import { useRouter } from '@/i18n/routing';
import {
  formatMinutesAgo,
  portalNotifications,
  type PortalNotification,
  type PortalNotificationTone,
} from '@/lib/mocks/notifications';
import { gateway } from '@/lib/gateway/client';

const iconButtonClass =
  'inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30';

export function Header() {
  const { toggleMobile } = useSidebarStore();
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);

  return (
    <HStack
      as="header"
      gap={2}
      px={{ initial: 3, sm: 5 }}
      className="sticky top-0 z-85 h-14 min-h-14 border-b border-border/60 bg-background/85 backdrop-blur-md"
    >
      <button type="button" onClick={toggleMobile} className={cn(iconButtonClass, 'lg:hidden')} aria-label="Open navigation">
        <List size={20} />
      </button>

      <Logo size={22} variant="icon" className="text-brand-primary sm:hidden" aria-hidden />

      <Box className="hidden min-w-0 sm:block">
        <Breadcrumbs />
      </Box>

      <Spacer flex />

      <Box className="hidden w-[min(420px,36vw)] lg:block">
        <QuickSearch />
      </Box>

      <button
        type="button"
        onClick={() => setMobileSearchOpen((v) => !v)}
        className={cn(iconButtonClass, 'lg:hidden')}
        aria-label={mobileSearchOpen ? 'Close search' : 'Search'}
        aria-expanded={mobileSearchOpen}
      >
        {mobileSearchOpen ? <X size={18} /> : <MagnifyingGlass size={18} />}
      </button>

      <HStack gap={1}>
        <ThemeToggle />
        <NotificationsMenu />
      </HStack>

      {mobileSearchOpen && (
        <Box px={3} py={2.5} className="absolute inset-x-0 top-full z-80 border-b border-border/60 bg-background/95 backdrop-blur-md lg:hidden">
          <QuickSearch autoFocus onNavigate={() => setMobileSearchOpen(false)} />
        </Box>
      )}
    </HStack>
  );
}

// ─── Quick search ────────────────────────────────────────────────────────────

interface SearchResult {
  label: string;
  group: string;
  href: string;
}

/** Jump to any page in the current workspace, or hand the query to Sinachi AI. ⌘K / Ctrl+K focuses it. */
function QuickSearch({ autoFocus, onNavigate }: { autoFocus?: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const { navGroups, activePersona } = usePortalNavigation();
  const [query, setQuery] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [highlight, setHighlight] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listId = React.useId();

  const destinations = React.useMemo<SearchResult[]>(() => {
    const seen = new Set<string>();
    const out: SearchResult[] = [];
    for (const group of navGroups) {
      for (const item of group.items) {
        const entries = item.subItems?.length
          ? item.subItems.map((sub) => ({ label: sub.label, href: sub.href }))
          : [{ label: item.label, href: item.href }];
        for (const entry of entries) {
          if (seen.has(entry.label + entry.href)) continue;
          seen.add(entry.label + entry.href);
          out.push({ ...entry, group: group.title });
        }
      }
    }
    return out;
  }, [navGroups]);

  const q = query.trim().toLowerCase();
  const matches = q
    ? destinations.filter((d) => d.label.toLowerCase().includes(q) || d.group.toLowerCase().includes(q))
    : destinations.slice(0, 6);
  const aiHref = `/portal/${activePersona === 'doctor' ? 'doctor' : 'patient'}/ai`;
  const results: SearchResult[] = q
    ? [...matches, { label: `Ask Sinachi AI: “${query.trim()}”`, group: 'Sinachi AI', href: aiHref }]
    : matches;
  const active = Math.min(highlight, Math.max(results.length - 1, 0));

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (result: SearchResult) => {
    router.push(result.href);
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
    onNavigate?.();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <Box className="relative">
      <HStack
        gap={2}
        px={3}
        className="h-9 rounded-lg border border-border/70 bg-surface transition-colors focus-within:border-brand-primary/50 focus-within:ring-2 focus-within:ring-brand-primary/15"
      >
        <MagnifyingGlass size={16} className="shrink-0 text-text-muted" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label="Search pages or ask Sinachi AI"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && results[active] ? `${listId}-${active}` : undefined}
          autoFocus={autoFocus}
          value={query}
          placeholder="Search pages or ask Sinachi AI…"
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlight(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        <Text as="span" variant="micro" className="hidden shrink-0 rounded border border-border px-1.5 py-0.5 font-medium text-text-muted xl:inline">
          ⌘K
        </Text>
      </HStack>

      {open && results.length > 0 && (
        <VStack
          as="ul"
          id={listId}
          role="listbox"
          gap={0.5}
          p={1.5}
          className="absolute inset-x-0 top-[calc(100%+6px)] z-120 max-h-80 overflow-y-auto rounded-xl border border-border bg-surface shadow-premium"
        >
          {!q && (
            <Box as="li" role="presentation" px={2.5} pt={1.5} pb={1}>
              <Text as="span" variant="micro" className="font-medium text-text-muted">
                Jump to
              </Text>
            </Box>
          )}
          {results.map((r, i) => {
            const isAi = r.group === 'Sinachi AI';
            return (
              <HStack
                asChild
                key={r.label + r.href}
                gap={3}
                px={2.5}
                py={2}
                className={cn('w-full cursor-pointer rounded-lg text-left', i === active ? 'bg-surface-muted' : 'hover:bg-surface-muted/60')}
              >
                <li
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    go(r);
                  }}
                  onMouseEnter={() => setHighlight(i)}
                >
                  {isAi ? (
                    <Sparkle size={16} className="shrink-0 text-brand-primary" />
                  ) : (
                    <ArrowRight size={16} className="shrink-0 text-text-muted" />
                  )}
                  <Text as="span" variant="sm" className="min-w-0 flex-1 truncate font-medium text-foreground">
                    {r.label}
                  </Text>
                  <Text as="span" variant="micro" className="shrink-0 text-text-muted">
                    {r.group}
                  </Text>
                </li>
              </HStack>
            );
          })}
        </VStack>
      )}
    </Box>
  );
}

// ─── Notifications ───────────────────────────────────────────────────────────

const toneHref: Record<PortalNotificationTone, string> = {
  appointment: '/portal/patient/appointments',
  care: '/portal/patient/records',
  marketplace: '/portal/patient/marketplace',
  message: '/portal/patient/appointments',
  system: '/portal/settings',
};

function NotificationsMenu() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  // Seeded from the same fixtures as the gateway, so the first render matches the server.
  const [items, setItems] = React.useState<PortalNotification[]>(portalNotifications);
  const ref = React.useRef<HTMLDivElement>(null);
  const unread = items.filter((n) => !n.read).length;

  React.useEffect(() => {
    let cancelled = false;
    gateway<(Omit<PortalNotification, 'minutesAgo'> & { createdAt: string })[]>('/notifications')
      .then((rows) => {
        if (cancelled) return;
        const now = Date.now();
        setItems(
          rows.map(({ createdAt, ...n }) => ({
            ...n,
            minutesAgo: Math.max(0, Math.round((now - new Date(createdAt).getTime()) / 60_000)),
          })),
        );
      })
      .catch(() => {
        // No session or gateway: keep the bundled notifications.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const markRead = (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    void gateway(`/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' }).catch(() => {});
  };

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    void gateway('/notifications/read-all', { method: 'POST' }).catch(() => {});
  };

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <Box ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={iconButtonClass}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
      >
        <Bell size={18} />
      </button>
      {unread > 0 && (
        <Box aria-hidden className="pointer-events-none absolute right-2 top-2 size-2 rounded-full border-[1.5px] border-background bg-brand-primary" />
      )}

      {open && (
        <VStack
          gap={0}
          className="absolute right-0 top-[calc(100%+10px)] z-120 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-border bg-surface shadow-premium"
        >
          <HStack justify="between" px={4} py={3} className="border-b border-border/60">
            <VStack gap={0.5}>
              <Text as="span" variant="sm" className="font-semibold text-foreground">
                Notifications
              </Text>
              <Text as="span" variant="micro" className="text-text-muted">
                {unread ? `${unread} unread` : 'You’re all caught up'}
              </Text>
            </VStack>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="h-7 rounded-md px-2 text-xs font-medium text-brand-primary hover:bg-brand-primary/10"
              >
                Mark all read
              </button>
            )}
          </HStack>
          <VStack as="ul" gap={0} p={1.5} className="max-h-[380px] overflow-y-auto">
            {items.map((n) => {
              const isUnread = !n.read;
              return (
                <HStack
                  asChild
                  key={n.id}
                  align="start"
                  gap={3}
                  px={3}
                  py={3}
                  className="w-full rounded-lg text-left transition-colors hover:bg-surface-muted"
                >
                  <li>
                    <button
                      type="button"
                      className="contents text-left"
                      onClick={() => {
                        markRead(n.id);
                        setOpen(false);
                        router.push(toneHref[n.tone]);
                      }}
                    >
                      <Box aria-hidden className={cn('mt-1.5 size-2 shrink-0 rounded-full', isUnread ? 'bg-brand-primary' : 'bg-transparent')} />
                      <VStack gap={1} className="min-w-0 flex-1">
                        <Text as="span" variant="sm" className={cn('truncate', isUnread ? 'font-medium text-foreground' : 'text-text-medium')}>
                          {n.title}
                        </Text>
                        <Text as="span" variant="xs" className="leading-relaxed text-text-muted">
                          {n.body}
                        </Text>
                        <Text as="span" variant="micro" className="text-text-muted/80">
                          {formatMinutesAgo(n.minutesAgo)}
                        </Text>
                      </VStack>
                    </button>
                  </li>
                </HStack>
              );
            })}
          </VStack>
        </VStack>
      )}
    </Box>
  );
}
