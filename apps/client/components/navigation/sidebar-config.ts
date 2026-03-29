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
  Bank,
  Shapes,
  Flask
} from '@phosphor-icons/react';

export interface SidebarSubItem {
  label: string;
  href: string;
  icon?: any;
}

export interface SidebarItemConfig {
  icon: any;
  label: string;
  href: string;
  hasSubmenu?: boolean;
  subItems?: SidebarSubItem[];
}

export interface SidebarGroupConfig {
  title: string;
  items: SidebarItemConfig[];
}

export const portalSidebarGroups: SidebarGroupConfig[] = [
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
      { 
        icon: Pulse, 
        label: 'Diagnostic Hub', 
        href: '/portal/tokens', 
        hasSubmenu: true,
        subItems: [
          { label: 'BNB Health', href: '/portal/tokens/bnb', icon: Bank },
          { label: 'ETH Network', href: '/portal/tokens/eth', icon: Shapes },
          { label: 'USDC Assets', href: '/portal/tokens/usdc', icon: Flask },
        ]
      },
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
