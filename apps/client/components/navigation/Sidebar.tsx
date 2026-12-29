"use client";

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useParams, useSearchParams } from 'next/navigation';
import {
  SidebarSimple,
  CaretDown,
  CaretUp,
  SignOut
} from '@phosphor-icons/react';
import type { IconProps } from '@phosphor-icons/react';
import {
  Button,
  Logo,
  Text,
  VStack,
  HStack,
  Box,
  Flex,
  Show,
  Hide,
  cn
} from '@sinachi/ui';
import { useSidebarStore } from '../../store/sidebarStore';
import { ProfileSwitcher, ProfileAvatar } from './WorkspaceSwitcher';
import type { Profile } from '@/types/portal';
import { clearAiToken } from '@/lib/ai/client';

interface SidebarProps {
  children: React.ReactNode;
  forcedMobile?: boolean;
}

const SidebarContext = React.createContext<{ forcedMobile: boolean }>({ forcedMobile: false });

export function Sidebar({ children, forcedMobile = false }: SidebarProps) {
  const { isCollapsed } = useSidebarStore();
  const activeCollapsed = isCollapsed && !forcedMobile;

  return (
    <SidebarContext.Provider value={{ forcedMobile }}>
      <Box
        as="aside"
        className={cn(
          "h-screen border-r border-border bg-background flex flex-col sticky top-0 z-95 pb-2 transition-all duration-300 ease-in-out",
          forcedMobile ? "flex lg:hidden w-full" : "hidden lg:flex",
          activeCollapsed ? 'w-[72px]' : 'w-[240px]'
        )}
      >
        {children}
      </Box>
    </SidebarContext.Provider>
  );
}

Sidebar.Header = function SidebarHeader({ showToggle = true }: { showToggle?: boolean }) {
  const { isCollapsed, toggle } = useSidebarStore();
  const { forcedMobile } = React.useContext(SidebarContext);
  const activeCollapsed = isCollapsed && !forcedMobile;
  const { locale } = useParams();
  const localeValue = Array.isArray(locale) ? locale[0] : locale;

  return (
    <HStack
      justify="between"
      px={activeCollapsed ? 3 : 4}
      className="h-[56px] min-h-[56px] border-b border-border transition-all duration-300"
    >
      <Link href={`/${localeValue}`} aria-label="Sinachi Health home" className="shrink-0">
        {activeCollapsed ? (
          <Logo size={24} variant="icon" className="text-brand-primary" />
        ) : (
          <Logo size={26} variant="full" />
        )}
      </Link>

      <Show when={showToggle && !forcedMobile}>
        <Button
          variant="ghost"
          size="none"
          onClick={toggle}
          className="inline-flex size-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
          aria-label={activeCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={activeCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <SidebarSimple size={18} className={cn("transition-transform duration-200", activeCollapsed && "rotate-180")} />
        </Button>
      </Show>
    </HStack>
  );
};

Sidebar.Nav = function SidebarNav({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useSidebarStore();
  const { forcedMobile } = React.useContext(SidebarContext);
  const activeCollapsed = isCollapsed && !forcedMobile;

  return (
    <Box as="nav" className={cn(
      "p-2 flex-1 custom-scrollbar scrollbar-hide",
      activeCollapsed ? "overflow-visible" : "overflow-y-auto"
    )}>
      <VStack gap={5} className="pt-4">
        {children}
      </VStack>
    </Box>
  );
};

Sidebar.Group = function SidebarGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const { isCollapsed } = useSidebarStore();
  const { forcedMobile } = React.useContext(SidebarContext);
  const activeCollapsed = isCollapsed && !forcedMobile;

  return (
    <VStack gap={1} as="li" className="list-none">
      <Hide when={activeCollapsed}>
        <Text variant="xs" className="px-3 pb-1 font-medium text-text-muted/80">
          {title}
        </Text>
      </Hide>
      <VStack gap={1} as="ul" className="list-none">
        {children}
      </VStack>
    </VStack>
  );
};

interface SidebarItemProps {
  icon: React.ComponentType<IconProps>;
  label: string;
  href: string;
  hasSubmenu?: boolean;
  subItems?: { label: string; href: string; icon?: React.ComponentType<IconProps> }[];
  match?: 'exact' | 'prefix';
  badge?: string;
}

function navMatches(
  pathname: string,
  locale: string,
  itemHref: string,
  match?: 'exact' | 'prefix',
  currentHash = '',
  currentSearch: URLSearchParams | null = null,
) {
  const [withoutHash, hash] = itemHref.split('#');
  const [clean, query] = withoutHash.split('?');
  const base = `/${locale}${clean}`;
  const expectedHash = hash ? `#${hash}` : '';
  if (expectedHash) return pathname === base && currentHash === expectedHash;
  if (query) {
    // Query-scoped links (e.g. `?type=Doctor`) match only when every expected param is present.
    const expected = new URLSearchParams(query);
    if (pathname !== base) return false;
    return [...expected.entries()].every(([key, value]) => currentSearch?.get(key) === value);
  }

  const mode = match ?? 'prefix';
  if (mode === 'exact') return pathname === base && !currentHash;
  return pathname === base || pathname.startsWith(`${base}/`);
}

function useCurrentHash() {
  const [hash, setHash] = React.useState('');

  React.useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener('hashchange', updateHash);
    window.addEventListener('popstate', updateHash);
    return () => {
      window.removeEventListener('hashchange', updateHash);
      window.removeEventListener('popstate', updateHash);
    };
  }, []);

  return hash;
}

Sidebar.Item = function SidebarItem({
  icon: Icon,
  label,
  href,
  hasSubmenu,
  subItems,
  match,
  badge,
}: SidebarItemProps) {
  const { isCollapsed, setMobileOpen } = useSidebarStore();
  const { forcedMobile } = React.useContext(SidebarContext);
  const activeCollapsed = isCollapsed && !forcedMobile;

  const pathname = usePathname();
  const { locale } = useParams();
  const localeValue = Array.isArray(locale) ? locale[0] : locale;
  const currentHash = useCurrentHash();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = React.useState(false);

  const hasSub = subItems && subItems.length > 0;

  const childActive =
    !!hasSub &&
    subItems.some((si) => {
      return navMatches(pathname, localeValue as string, si.href, 'exact', currentHash, searchParams);
    });
  // Keep a submenu expanded while the user is anywhere inside its section.
  const sectionActive = !!hasSub && navMatches(pathname, localeValue as string, href, 'prefix');

  const isActive = hasSub
    ? childActive
    : navMatches(pathname, localeValue as string, href, match, currentHash);

  const [prevSectionActive, setPrevSectionActive] = React.useState(false);
  if ((childActive || sectionActive) !== prevSectionActive) {
    setPrevSectionActive(childActive || sectionActive);
    if (childActive || sectionActive) setIsOpen(true);
  }

  return (
    <VStack as="li" gap={1} className="list-none">
      <Link
        href={hasSub ? '#' : `/${localeValue}${href}`}
        onClick={(e) => {
          if (hasSub) {
            e.preventDefault();
            setIsOpen(!isOpen);
            return;
          }
          if (forcedMobile) {
            setMobileOpen(false);
          }
        }}
        className={cn(
          "relative flex h-9 items-center gap-3 px-3 rounded-lg transition-colors text-sm group",
          isActive && !hasSub
            ? 'bg-surface-muted text-foreground font-medium'
            : 'text-text-medium hover:bg-surface-muted/70 hover:text-foreground',
          activeCollapsed ? 'justify-center px-0' : ''
        )}
      >
        <Icon size={18} className={cn(
          "transition-colors",
          isActive && !hasSub ? 'text-brand-primary' : 'text-text-muted group-hover:text-text-medium',
        )} />

        <Hide when={activeCollapsed}>
          <HStack gap={1.5} className="min-w-0 flex-1">
            <Text as="span" variant="sm" className="line-clamp-1 text-inherit">
              {label}
            </Text>
            {badge ? (
              <Text as="span" variant="micro" className="shrink-0 rounded px-1.5 py-0.5 font-medium leading-none text-text-muted ring-1 ring-border">
                {badge}
              </Text>
            ) : null}
          </HStack>
        </Hide>

        <Show when={!activeCollapsed && !!(hasSubmenu || hasSub)}>
          <CaretDown
            size={14}
            className={cn(
              "ml-auto transition-transform duration-300 text-text-muted/80",
              isOpen ? "rotate-180 text-foreground/90" : "group-hover:text-foreground/80"
            )}
          />
        </Show>

        <Show when={activeCollapsed}>
          <Box px={2} py={1} role="tooltip" className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-110 -translate-y-1/2 whitespace-nowrap rounded-md bg-foreground opacity-0 shadow-premium transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
            <Text as="span" variant="xs" className="font-medium text-background">{label}</Text>
          </Box>
        </Show>
      </Link>

      <Show when={!activeCollapsed && !!hasSub && isOpen}>
        <Box className="relative ml-[30px] mt-1 animate-in fade-in slide-in-from-top-2 duration-300">
          {subItems?.map((sub, idx) => {
            const isSubActive = navMatches(
              pathname,
              localeValue as string,
              sub.href,
              'exact',
              currentHash,
              searchParams,
            );
            const isLast = idx === (subItems?.length ?? 0) - 1;
            return (
              <Flex key={sub.label} className="relative">
                {/* Vertical rail — extends full height except on last item where it stops at the branch center */}
                <Box className={cn(
                  "absolute left-0 w-px bg-text-muted/20",
                  isLast ? "top-0 h-[50%]" : "top-0 bottom-0"
                )} />
                {/* Curved L-branch from rail to text */}
                <Box className="absolute left-0 top-[50%] w-4 h-[50%] -translate-y-full border-l border-b border-text-muted/20 rounded-bl-xl" />
                <Link
                  href={`/${localeValue}${sub.href}`}
                  onClick={() => {
                    if (forcedMobile) setMobileOpen(false);
                  }}
                  className={cn(
                    "ml-6 py-1.5 transition-colors duration-200 text-sm",
                    isSubActive
                      ? "text-foreground font-medium"
                      : "text-text-muted hover:text-foreground"
                  )}
                >
                  {sub.label}
                </Link>
              </Flex>
            );
          })}
        </Box>
      </Show>
    </VStack>
  );
};

Sidebar.Footer = function SidebarFooter({
  activeProfile,
}: {
  activeProfile: Profile | null;
}) {
  const { isCollapsed } = useSidebarStore();
  const { forcedMobile } = React.useContext(SidebarContext);
  const activeCollapsed = isCollapsed && !forcedMobile;
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const displayProfile = activeProfile ?? {
    id: 'fallback',
    persona: 'patient' as const,
    displayName: 'Ashley Curtin',
    typeLabel: 'Patient',
    avatarUrl: null,
    initials: 'AC',
  };

  return (
    <VStack
      px={activeCollapsed ? 0 : 2}
      py={2}
      gap={2}
      className={cn("border-t border-border relative", activeCollapsed ? 'items-center' : '')}
      ref={menuRef}
    >
      {/* Profile switcher dropdown (opens above footer) */}
      {menuOpen && (
        <Box
          className={cn(
            "absolute bottom-full mb-2 overflow-hidden rounded-xl border border-border bg-surface shadow-premium z-120 animate-in fade-in duration-150",
            activeCollapsed ? 'left-[calc(100%+8px)] bottom-0 mb-0 w-[240px]' : 'left-2 right-2'
          )}
        >
          <VStack gap={0}>
            <ProfileSwitcher onSelect={() => setMenuOpen(false)} />

            <VStack gap={0} p={1.5} className="border-t border-border/70">
              <Button
                variant="ghost"
                size="none"
                className="flex h-9 w-full items-center justify-start gap-2.5 rounded-lg px-3 text-sm text-text-medium transition-colors hover:bg-surface-muted hover:text-foreground"
                onClick={() => void signOut()}
              >
                <SignOut size={16} />
                <Text as="span" variant="sm" className="text-inherit">Sign out</Text>
              </Button>
            </VStack>
          </VStack>
        </Box>
      )}

      {/* Active profile trigger */}
      <Box
        as="button"
        onClick={() => setMenuOpen(!menuOpen)}
        className={cn(
          "group flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-surface-muted",
          activeCollapsed ? 'relative justify-center px-0' : '',
          menuOpen && 'bg-surface-muted'
        )}
      >
        <ProfileAvatar profile={displayProfile} size="sm" />
        <Hide when={activeCollapsed}>
          <VStack gap={0} className="flex-1 overflow-hidden text-left">
            <Text variant="sm" className="line-clamp-1 font-medium text-foreground">
              {displayProfile.displayName}
            </Text>
            <Text variant="xs" className="truncate text-text-muted">
              {displayProfile.typeLabel}
            </Text>
          </VStack>
          <CaretUp
            size={14}
            className={cn(
              "transition-transform duration-200 shrink-0 text-text-muted/80 group-hover:text-foreground/80",
              menuOpen ? "text-foreground/90" : "rotate-180"
            )}
          />
        </Hide>

        <Show when={activeCollapsed}>
          <Box px={2} py={1} role="tooltip" className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-110 -translate-y-1/2 whitespace-nowrap rounded-md bg-foreground opacity-0 shadow-premium transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
            <Text as="span" variant="xs" className="font-medium text-background">{displayProfile.displayName}</Text>
          </Box>
        </Show>
      </Box>
    </VStack>
  );
};

/** One session for the whole portal: ending it also signs Sinachi AI out. */
async function signOut() {
  clearAiToken();
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
  const locale = window.location.pathname.split('/').filter(Boolean)[0] ?? 'en';
  window.location.assign(`/${locale}/login`);
}
