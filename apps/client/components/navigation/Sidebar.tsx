"use client";

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import {
  SidebarSimple,
  CaretDown,
  SignOut
} from '@phosphor-icons/react';
import {
  Logo,
  Flex,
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

/**
 * 🧭 Senior Architecture: Compound Sidebar System (V4: Zustand-Integrated)
 * -----------------------------------------------------------
 * This version uses Zustand for global collapsed state (desktop)
 * and props/state for mobile instances.
 */

interface SidebarProps {
  children: React.ReactNode;
  forcedMobile?: boolean; // If true, always behaves as "not desktop collapsed" 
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

/** 🏔️ Sidebar Header */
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
        <button
          onClick={toggle}
          className="text-text-muted/40 hover:text-brand-primary transition-all p-1.5 rounded-lg hover:bg-brand-primary/5"
          title={activeCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          <SidebarSimple size={18} weight="bold" className={cn("transition-transform duration-300", activeCollapsed && "rotate-180")} />
        </button>
      </Show>
    </HStack>
  );
};

/** 🥞 Sidebar Navigation Container */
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

/** 📂 Sidebar Group */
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

/** 📍 Sidebar Item */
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
    <li className="list-none flex flex-col gap-1">
      <Link
        href={hasSub ? '#' : `/${locale}${href}`}
        onClick={(e) => {
          if (hasSub) {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
        className={cn(
          "relative flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-300 text-[13px] font-bold tracking-tight group border",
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
          <span className="line-clamp-1">{label}</span>
        </Hide>

        <Show when={!activeCollapsed && !!(hasSubmenu || hasSub)}>
          <CaretDown
            size={14}
            className={cn("ml-auto transition-transform duration-300", isOpen ? "rotate-180 opacity-60" : "opacity-20")}
          />
        </Show>

        {/* 🏷️ Collapsed Tooltip */}
        <Show when={activeCollapsed}>
          <Box px={3} py={1.5} className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 bg-zinc-900 text-white text-[11px] font-bold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 whitespace-nowrap z-110 shadow-xl border border-white/5">
            {label}
            <Box className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-900 border-l border-b border-white/5 rotate-45" />
          </Box>
        </Show>
      </Link>

      {/* 🌿 Nested Sub-navigation (Tree UI) */}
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
                  "relative flex items-center gap-3 py-2 pl-2 rounded-xl transition-all duration-200 text-[12px] font-semibold tracking-tight",
                  isSubActive ? "text-brand-primary" : "text-text-muted/60 hover:text-foreground"
                )}
              >
                <Box className="absolute left-[-18px] top-1/2 -translate-y-1/2 w-3.5 h-px bg-border/40" />
                {sub.icon && <sub.icon size={14} className={isSubActive ? 'text-brand-primary' : 'text-text-muted/20'} />}
                <span>{sub.label}</span>
              </Link>
            )
          })}
        </VStack>
      </Show>
    </li>
  );
};

/** 👤 Sidebar Profile / Footer */
Sidebar.Footer = function SidebarFooter({ name, email, avatarLabel }: { name: string; email: string; avatarLabel: string }) {
  const { isCollapsed } = useSidebarStore();
  const { forcedMobile } = React.useContext(SidebarContext);
  const activeCollapsed = isCollapsed && !forcedMobile;

  return (
    <VStack
      px={activeCollapsed ? 0 : 2}
      pt={2}
      gap={4}
      className={cn("border-t border-border", activeCollapsed ? 'items-center' : '')}
    >
      <Box className={cn(
        "flex items-center gap-3 p-2 py-3 rounded-2xl bg-surface/40 hover:bg-surface transition-all cursor-pointer group border border-border hover:border-brand-primary/20 w-full",
        activeCollapsed ? 'justify-center px-0 relative' : ''
      )}>
        <Flex align="center" justify="center" className="w-9 h-9 rounded-full bg-linear-to-br from-brand-primary to-brand-secondary text-white font-black text-xs shrink-0 shadow-lg border border-white/10 text-[10px]">
          {avatarLabel}
        </Flex>
        <Hide when={activeCollapsed}>
          <VStack gap={0} className="flex-1 overflow-hidden animate-in fade-in slide-in-from-left-2 transition-all">
            <Text variant="sm" className="font-bold text-foreground tracking-tight line-clamp-1">{name}</Text>
            <Text variant="xs" className="mt-1 opacity-40 truncate">{email}</Text>
          </VStack>
          <SignOut size={16} className="text-text-muted/40 group-hover:text-error transition-colors" />
        </Hide>

        <Show when={activeCollapsed}>
          <Box px={3} py={1.5} className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 bg-zinc-900 text-white text-[11px] font-bold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 whitespace-nowrap z-110 shadow-xl border border-white/5">
            {name}
            <Box className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-900 border-l border-b border-white/5 rotate-45" />
          </Box>
        </Show>
      </Box>
    </VStack>
  );
};

/** 🏷️ Sidebar Context Tag */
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
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-text-muted/60 whitespace-nowrap">
            {label}
          </span>
        </Hide>
        <Show when={activeCollapsed}>
          <Box px={3} py={1.5} className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 bg-zinc-900 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-200 whitespace-nowrap z-110 shadow-2xl border border-white/5">
            {label}
            <Box className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-900 border-l border-b border-white/5 rotate-45" />
          </Box>
        </Show>
      </HStack>
    </Box>
  );
};
