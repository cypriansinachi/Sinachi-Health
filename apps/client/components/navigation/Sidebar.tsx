"use client";

import { 
  LayoutDashboard, 
  Search, 
  Activity, 
  Settings, 
  User, 
  HelpCircle, 
  ArrowLeftRight, 
  Users, 
  TrendingUp, 
  Wallet, 
  Star,
  ChevronDown,
  LogOut,
  ChevronLeft
} from 'lucide-react';
import { Logo, Heading, Text } from '@sinachi/ui';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { useSidebarStore } from '../../store/sidebarStore';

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
      { icon: LayoutDashboard, label: 'Dashboard', href: '/portal' },
      { icon: Wallet, label: 'My Wallet', href: '/portal/wallet' },
      { icon: Search, label: 'Explore AI', href: '/portal/explore' },
      { icon: Star, label: 'Watchlist', href: '/portal/watchlist' },
    ]
  },
  {
    title: 'Intelligence',
    items: [
      { icon: Activity, label: 'Diagnostic Hub', href: '/portal/tokens', hasSubmenu: true },
      { icon: ArrowLeftRight, label: 'Transfers', href: '/portal/transfers' },
      { icon: Users, label: 'Patient Network', href: '/portal/holders' },
      { icon: TrendingUp, label: 'Health Trends', href: '/portal/charts' },
    ]
  },
  {
    title: 'System Profile',
    items: [
      { icon: HelpCircle, label: 'Support Center', href: '/portal/help' },
      { icon: Settings, label: 'General Settings', href: '/portal/settings' },
      { icon: User, label: 'My Profile', href: '/portal/profile' },
    ]
  }
];

export function Sidebar() {
  const pathname = usePathname();
  const { locale } = useParams();
  const { isCollapsed, toggle } = useSidebarStore();

  return (
    <aside 
      className={`h-screen border-r border-border bg-surface/30 backdrop-blur-xl flex flex-col sticky top-0 z-[95] pb-2 transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-16' : 'w-[208px]'
      }`}
    >
      
      {/* 🏔️ Sidebar Brand Head: Branding Update 'Portal' */}
      <div className={`p-5 flex items-center h-[56px] min-h-[56px] border-b border-border ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!isCollapsed && (
          <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-500">
             <Logo size={28} variant="short" />
             <Heading variant="h6" as="h4" className="text-sm font-black text-foreground tracking-tight leading-none uppercase">
                Portal
             </Heading>
          </div>
        )}
        <button 
          onClick={toggle}
          className="text-text-muted/40 hover:text-brand-primary transition-all p-1"
        >
          <ChevronLeft size={16} className={`transition-transform duration-500 ${isCollapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* 🧭 Migrated Navigation: 13px labels powered by Text component */}
      <nav className="p-2 overflow-y-auto flex-1 custom-scrollbar scrollbar-hide">
        <ul className="flex flex-col gap-6 mt-6">
          {sidebarGroups.map((group) => (
            <li key={group.title} className="flex flex-col gap-1.5">
              {!isCollapsed && (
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
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-300 text-[13px] font-bold tracking-tight group border ${
                          isActive 
                            ? 'bg-brand-primary text-white border-brand-primary/20 shadow-premium' 
                            : 'text-text-muted/80 hover:bg-brand-primary/5 hover:text-brand-primary border-transparent hover:border-border'
                        } ${isCollapsed ? 'justify-center p-2.5' : ''}`}
                      >
                        <item.icon size={18} className={isActive ? 'text-white' : 'text-text-muted/40 group-hover:text-brand-primary'} />
                        {!isCollapsed && <span className="line-clamp-1">{item.label}</span>}
                        {!isCollapsed && item.hasSubmenu && <ChevronDown size={14} className="ml-auto opacity-20" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </nav>

      {/* 👤 Migrated Profile Area */}
      <div className="mt-auto px-2 pt-4 border-t border-border">
        <div className={`flex items-center gap-3 p-2 py-3 rounded-2xl bg-surface/40 hover:bg-surface transition-all cursor-pointer group mb-2 border border-border hover:border-brand-primary/20 ${isCollapsed ? 'justify-center px-0' : ''}`}>
           <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white font-black text-xs shrink-0 shadow-lg border border-white/10 text-[10px]">
              AC
           </div>
           {!isCollapsed && (
              <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-2 transition-all">
                <Text variant="body-small" className="font-bold text-foreground tracking-tight line-clamp-1">Ashley Curtin</Text>
                <Text variant="tiny" className="mt-1 opacity-40 truncate">ashley@sinachi.com</Text>
              </div>
           )}
           {!isCollapsed && <LogOut size={16} className="text-text-muted/40 group-hover:text-error transition-colors" />}
        </div>
      </div>

    </aside>
  );
}
