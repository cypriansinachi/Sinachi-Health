"use client";

import { 
  SquaresFour, 
  MagnifyingGlass, 
  Pulse, 
  Gear, 
  User, 
  Question, 
  ArrowsLeftRight, 
  Users, 
  TrendUp, 
  Wallet, 
  Star,
  CaretDown,
  SignOut,
  SidebarSimple
} from '@phosphor-icons/react';
import { Logo, Heading, Text } from '@sinachi/ui';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { useSidebarStore } from '../../store/sidebarStore';
import { cn } from '@sinachi/ui';

/**
 * 🧭 Component-Powered Sinachi Sidebar
 * -------------------------------------
 * Branding: Updated to 'Portal' next to SH Logo.
 * Typography: Fully migrated to Heading/Text components.
 */

const sidebarGroups = [
  {
    title: 'Management',
    items: [
      { icon: SquaresFour, label: 'Dashboard', href: '/portal' },
      { icon: Wallet, label: 'My Wallet', href: '/portal/wallet' },
      { icon: MagnifyingGlass, label: 'Explore AI', href: '/portal/explore' },
      { icon: Star, label: 'Watchlist', href: '/portal/watchlist' },
    ]
  },
  {
    title: 'Intelligence',
    items: [
      { icon: Pulse, label: 'Diagnostic Hub', href: '/portal/tokens', hasSubmenu: true },
      { icon: ArrowsLeftRight, label: 'Transfers', href: '/portal/transfers' },
      { icon: Users, label: 'Patient Network', href: '/portal/holders' },
      { icon: TrendUp, label: 'Health Trends', href: '/portal/charts' },
    ]
  },
  {
    title: 'System Profile',
    items: [
      { icon: Question, label: 'Support Center', href: '/portal/help' },
      { icon: Gear, label: 'General Settings', href: '/portal/settings' },
      { icon: User, label: 'My Profile', href: '/portal/profile' },
    ]
  }
];

export function Sidebar({ forcedMobile = false }: { forcedMobile?: boolean }) {
  const pathname = usePathname();
  const { locale } = useParams();
  const { isCollapsed, toggle } = useSidebarStore();

  const activeCollapsed = isCollapsed && !forcedMobile;

   return (
    <aside 
      className={cn(
        "h-screen border-r border-border bg-surface/30 backdrop-blur-xl flex flex-col sticky top-0 z-[95] pb-2 transition-all duration-300 ease-in-out",
        forcedMobile ? "flex lg:hidden w-full" : "hidden lg:flex",
        activeCollapsed ? 'w-[68px]' : 'w-[208px]'
      )}
    >
      
      {/* 🏔️ Sidebar Brand Head: Branding Update 'Portal' */}
      <div className={cn(
        "p-4 flex items-center h-[56px] min-h-[56px] border-b border-border",
        activeCollapsed ? 'justify-center' : 'justify-between'
      )}>
        <div className="flex items-center gap-3">
           <Logo size={24} variant="icon" className="shrink-0" />
           {!activeCollapsed && (
              <Heading variant="h6" as="h4" className="text-sm font-black text-foreground tracking-tight leading-none uppercase animate-in fade-in slide-in-from-left-2 duration-500">
                 Portal
              </Heading>
           )}
        </div>
        
        {!activeCollapsed && !forcedMobile && (
          <button 
            onClick={toggle}
            className="text-text-muted/40 hover:text-brand-primary transition-all p-1.5 rounded-lg hover:bg-brand-primary/5"
            title="Collapse Sidebar"
          >
            <SidebarSimple size={18} weight="bold" />
          </button>
        )}
      </div>

      {/* Toggler for Collapsed State */}
      {activeCollapsed && (
        <div className="flex justify-center py-4 border-b border-border/10">
          <button 
            onClick={toggle}
            className="text-text-muted/40 hover:text-brand-primary transition-all p-2 rounded-xl hover:bg-brand-primary/5"
            title="Expand Sidebar"
          >
            <SidebarSimple size={20} weight="bold" className="rotate-180" />
          </button>
        </div>
      )}

      {/* 🧭 Migrated Navigation: 13px labels powered by Text component */}
      <nav className={cn(
        "p-2 flex-1 custom-scrollbar scrollbar-hide",
        activeCollapsed ? "overflow-visible" : "overflow-y-auto"
      )}>
        <ul className="flex flex-col gap-6 mt-6">
          {sidebarGroups.map((group) => (
            <li key={group.title} className="flex flex-col gap-1.5">
              {!activeCollapsed && (
                <Text variant="tiny" className="font-black uppercase text-text-muted/30 tracking-[0.2em] px-3 mb-2">
                  {group.title}
                </Text>
              )}
              
              <ul className="flex flex-col gap-1">
                {group.items.map((item) => {
                  const isActive = pathname === `/${locale}${item.href}`;
                  return (
                    <li key={item.label}>
                      <Link 
                        href={`/${locale}${item.href}`}
                        className={cn(
                          "relative flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-300 text-[13px] font-bold tracking-tight group border",
                          isActive 
                            ? 'bg-brand-primary text-white border-brand-primary/20 shadow-premium' 
                            : 'text-text-muted/80 hover:bg-brand-primary/5 hover:text-brand-primary border-transparent hover:border-border',
                          activeCollapsed ? 'justify-center p-2.5' : ''
                        )}
                      >
                        <item.icon size={18} className={isActive ? 'text-white' : 'text-text-muted/40 group-hover:text-brand-primary'} />
                        {!activeCollapsed && <span className="line-clamp-1">{item.label}</span>}
                        {!activeCollapsed && item.hasSubmenu && <CaretDown size={14} className="ml-auto opacity-20" />}
                        
                        {/* 🏷️ Collapsed Tooltip */}
                        {activeCollapsed && (
                          <div className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 px-3 py-1.5 bg-zinc-900 text-white text-[11px] font-bold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 whitespace-nowrap z-[110] shadow-xl border border-white/5">
                            {item.label}
                            <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-900 border-l border-b border-white/5 rotate-45" />
                          </div>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </nav>

      {/* 🏷️ Dashboard Context Tag: Handcrafted System Label */}
      <div className={cn("px-4 mb-3 mt-auto", activeCollapsed ? "px-0 flex justify-center" : "")}>
        <div className={cn(
          "flex items-center gap-2.5 group cursor-default transition-all relative",
          activeCollapsed ? 'w-8 h-8 justify-center rounded-lg bg-surface/40 border border-border/40' : 'bg-surface/50 border border-border/30 rounded-full px-3 py-1.5'
        )}>
          <div className="w-1.5 h-1.5 rounded-full bg-brand-primary/60 shrink-0" />
          
          {!activeCollapsed && (
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-text-muted/60 whitespace-nowrap">
              Patient
            </span>
          )}

          {/* 🏷️ Collapsed Label Tooltip */}
          {activeCollapsed && (
            <div className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 px-3 py-1.5 bg-zinc-900 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-200 whitespace-nowrap z-[110] shadow-2xl border border-white/5">
              Patient Portal
              <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-900 border-l border-b border-white/5 rotate-45" />
            </div>
          )}
        </div>
      </div>

      {/* 👤 Migrated Profile Area */}
      <div className={cn(
         "px-2 pt-2 border-t border-border",
         activeCollapsed ? 'justify-center px-0' : ''
       )}>
         <div className={cn(
           "flex items-center gap-3 p-2 py-3 rounded-2xl bg-surface/40 hover:bg-surface transition-all cursor-pointer group mb-2 border border-border hover:border-brand-primary/20",
           activeCollapsed ? 'justify-center px-0 relative' : ''
         )}>
           <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white font-black text-xs shrink-0 shadow-lg border border-white/10 text-[10px]">
              AC
           </div>
           {!activeCollapsed && (
              <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-2 transition-all">
                 <Text variant="body-small" className="font-bold text-foreground tracking-tight line-clamp-1">Ashley Curtin</Text>
                 <Text variant="tiny" className="mt-1 opacity-40 truncate">ashley@sinachi.com</Text>
              </div>
           )}
           {!activeCollapsed && <SignOut size={16} className="text-text-muted/40 group-hover:text-error transition-colors" />}

           {/* 🏷️ Profile Tooltip */}
           {activeCollapsed && (
             <div className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 px-3 py-1.5 bg-zinc-900 text-white text-[11px] font-bold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 whitespace-nowrap z-[110] shadow-xl border border-white/5">
               Ashley Curtin
               <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-900 border-l border-b border-white/5 rotate-45" />
             </div>
           )}
        </div>
      </div>

    </aside>
  );
}
