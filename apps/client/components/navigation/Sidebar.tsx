"use client";

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import {
  SidebarSimple,
  CaretDown,
  CaretUp,
  SignOut
} from '@phosphor-icons/react';
import {
  Button,
  Logo,
  Heading,
  Text,
  VStack,
  HStack,
  Box,
  Show,
  Hide,
  cn
} from '@sinachi/ui';
import { useSidebarStore } from '../../store/sidebarStore';
import { ProfileSwitcher, ProfileAvatar } from './WorkspaceSwitcher';
import type { Profile } from '@/types/portal';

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
          activeCollapsed ? 'w-[68px]' : 'w-[208px]'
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

  return (
    <HStack
      align="center"
      justify="between"
      px={activeCollapsed ? 3 : 4}
      className="h-[56px] min-h-[56px] border-b border-border transition-all duration-300"
    >
      <HStack gap={3}>
        <Logo size={activeCollapsed ? 20 : 24} variant="icon" className="shrink-0 text-brand-primary" />
        <Hide when={activeCollapsed}>
          <Heading size="6" as="h4" className="text-sm font-black text-foreground tracking-tight leading-none uppercase">
            Portal
          </Heading>
        </Hide>
      </HStack>

      <Show when={showToggle && !forcedMobile}>
        <Button
          variant="ghost"
          size="none"
          onClick={toggle}
          className="text-text-muted/40 hover:text-brand-primary transition-all p-1.5 rounded-lg hover:bg-brand-primary/5"
          title={activeCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          <SidebarSimple size={18} weight="bold" className={cn("transition-transform duration-300", activeCollapsed && "rotate-180")} />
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
      <VStack gap={6} className="pt-6 animate-in slide-in-from-left-4 duration-500">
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
    <VStack gap={1.5} as="li" className="list-none">
      <Hide when={activeCollapsed}>
        <Text variant="xs" className="font-black uppercase text-text-muted/30 tracking-[0.2em] px-3 mb-2">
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
  icon: any;
  label: string;
  href: string;
  hasSubmenu?: boolean;
  subItems?: { label: string; href: string; icon?: any }[];
}

Sidebar.Item = function SidebarItem({ icon: Icon, label, href, hasSubmenu, subItems }: SidebarItemProps) {
  const { isCollapsed } = useSidebarStore();
  const { forcedMobile } = React.useContext(SidebarContext);
  const activeCollapsed = isCollapsed && !forcedMobile;

  const pathname = usePathname();
  const { locale } = useParams();
  const [isOpen, setIsOpen] = React.useState(false);

  const isActive = pathname === `/${locale}${href}` || (subItems?.some(si => pathname === `/${locale}${si.href}`));
  const hasSub = subItems && subItems.length > 0;

  React.useEffect(() => {
    if (isActive && hasSub) setIsOpen(true);
  }, [isActive, hasSub]);

  return (
    <Box as="li" className="list-none flex flex-col gap-1">
      <Link
        href={hasSub ? '#' : `/${locale}${href}`}
        onClick={(e) => {
          if (hasSub) {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
        className={cn(
          "relative flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-300 text-sm font-bold tracking-tight group border",
          isActive && !hasSub
            ? 'bg-brand-primary text-white border-brand-primary/20 shadow-premium'
            : 'text-text-muted/80 hover:bg-brand-primary/5 hover:text-brand-primary border-transparent hover:border-border',
          activeCollapsed ? 'justify-center p-2.5' : '',
          hasSub && isOpen && !activeCollapsed ? 'bg-surface/50 border-border/10' : ''
        )}
      >
        <Icon size={18} className={cn(
          "transition-colors",
          isActive && !hasSub ? 'text-white' : 'text-text-muted/40 group-hover:text-brand-primary',
          hasSub && isOpen && !activeCollapsed ? 'text-brand-primary' : ''
        )} />

        <Hide when={activeCollapsed}>
          <Text as="span" variant="sm" className="line-clamp-1 font-bold tracking-tight text-inherit">
            {label}
          </Text>
        </Hide>

        <Show when={!activeCollapsed && !!(hasSubmenu || hasSub)}>
          <CaretDown
            size={14}
            className={cn("ml-auto transition-transform duration-300", isOpen ? "rotate-180 opacity-60" : "opacity-20")}
          />
        </Show>

        <Show when={activeCollapsed}>
          <Box px={3} py={1.5} className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 bg-zinc-900 text-white text-micro font-bold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 whitespace-nowrap z-110 shadow-xl border border-white/5">
            <Text as="span" variant="xs" className="text-white font-bold">{label}</Text>
            <Box className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-900 border-l border-b border-white/5 rotate-45" />
          </Box>
        </Show>
      </Link>

      <Show when={!activeCollapsed && !!hasSub && isOpen}>
        <VStack gap={0} pl={9} className="relative animate-in fade-in slide-in-from-top-2 duration-300">
          <Box className="absolute left-[21px] top-0 bottom-[14px] w-px bg-border/40" />
          {subItems?.map((sub) => {
            const isSubActive = pathname === `/${locale}${sub.href}`;
            return (
              <Link
                key={sub.label}
                href={`/${locale}${sub.href}`}
                className={cn(
                  "relative flex items-center gap-3 py-2 pl-2 rounded-xl transition-all duration-200 text-xs font-semibold tracking-tight",
                  isSubActive ? "text-brand-primary" : "text-text-muted/60 hover:text-foreground"
                )}
              >
                <Box className="absolute left-[-18px] top-1/2 -translate-y-1/2 w-3.5 h-px bg-border/40" />
                {sub.icon && <sub.icon size={14} className={isSubActive ? 'text-brand-primary' : 'text-text-muted/20'} />}
                <Text as="span" variant="xs" className="font-semibold tracking-tight text-inherit">
                  {sub.label}
                </Text>
              </Link>
            )
          })}
        </VStack>
      </Show>
    </Box>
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
      pt={2}
      gap={2}
      className={cn("border-t border-border relative", activeCollapsed ? 'items-center' : '')}
      ref={menuRef}
    >
      {/* Profile switcher dropdown (opens above footer) */}
      {menuOpen && (
        <Box
          className={cn(
            "absolute bottom-full mb-2 bg-background border border-border rounded-2xl shadow-premium z-120 animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-200 overflow-hidden",
            activeCollapsed ? 'left-[calc(100%+8px)] bottom-0 mb-0 w-[240px]' : 'left-2 right-2'
          )}
        >
          <VStack gap={0}>
            <ProfileSwitcher onSelect={() => setMenuOpen(false)} />

            <VStack gap={0} px={2} py={1.5} className="border-t border-border/20">
              <Button
                variant="ghost"
                size="none"
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-error/70 hover:bg-error/5 hover:text-error transition-all w-full justify-start"
                onClick={() => setMenuOpen(false)}
              >
                <SignOut size={14} weight="bold" />
                <Text as="span" variant="xs" className="font-bold text-inherit">Sign out</Text>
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
          "flex items-center gap-3 p-2 py-3 rounded-2xl bg-surface/40 hover:bg-surface transition-all cursor-pointer group border border-border hover:border-brand-primary/20 w-full",
          activeCollapsed ? 'justify-center px-0 relative' : '',
          menuOpen && 'bg-surface border-brand-primary/20'
        )}
      >
        <ProfileAvatar profile={displayProfile} size="sm" />
        <Hide when={activeCollapsed}>
          <VStack gap={0} className="flex-1 overflow-hidden text-left">
            <Text variant="sm" className="font-bold text-foreground tracking-tight line-clamp-1">
              {displayProfile.displayName}
            </Text>
            <Text variant="xs" className="text-text-muted/40 truncate leading-tight">
              {displayProfile.typeLabel}
            </Text>
          </VStack>
          <CaretUp
            size={14}
            className={cn(
              "text-text-muted/30 transition-transform duration-200 shrink-0",
              !menuOpen && "rotate-180"
            )}
          />
        </Hide>

        <Show when={activeCollapsed}>
          <Box px={3} py={1.5} className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 bg-zinc-900 text-white text-micro font-bold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 whitespace-nowrap z-110 shadow-xl border border-white/5">
            <Text as="span" variant="xs" className="text-white font-bold">{displayProfile.displayName}</Text>
            <Box className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-900 border-l border-b border-white/5 rotate-45" />
          </Box>
        </Show>
      </Box>
    </VStack>
  );
};

Sidebar.ContextTag = function SidebarContextTag({ label }: { label: string }) {
  const { isCollapsed } = useSidebarStore();
  const { forcedMobile } = React.useContext(SidebarContext);
  const activeCollapsed = isCollapsed && !forcedMobile;

  return (
    <Box px={activeCollapsed ? 0 : 4} mb={3} className="mt-auto flex" style={{ justifyContent: activeCollapsed ? 'center' : undefined }}>
      <HStack
        align="center"
        gap={2.5}
        className={cn(
          "group cursor-default transition-all relative",
          activeCollapsed ? 'w-8 h-8 justify-center rounded-lg bg-surface/40 border border-border/40' : 'bg-surface/50 border border-border/30 rounded-full px-3 py-1.5'
        )}
      >
        <Box className="w-1.5 h-1.5 rounded-full bg-brand-primary/60 shrink-0" />
        <Hide when={activeCollapsed}>
          <Text as="span" variant="micro" className="text-9xs leading-none font-bold uppercase tracking-[0.18em] text-text-muted/60 whitespace-nowrap">
            {label}
          </Text>
        </Hide>
        <Show when={activeCollapsed}>
          <Box px={3} py={1.5} className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 bg-zinc-900 text-white rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-200 whitespace-nowrap z-110 shadow-2xl border border-white/5">
            <Text as="span" variant="micro" className="text-9xs leading-none text-white font-bold uppercase tracking-[0.16em]">{label}</Text>
            <Box className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-900 border-l border-b border-white/5 rotate-45" />
          </Box>
        </Show>
      </HStack>
    </Box>
  );
};
