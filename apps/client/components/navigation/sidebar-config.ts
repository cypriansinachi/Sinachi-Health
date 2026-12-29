/* eslint-disable @typescript-eslint/no-explicit-any -- Phosphor icon props are narrower than our config type */
import type { ComponentType } from 'react';
import {
  SquaresFour,
  Pulse,
  Gear,
  Question,
  Users,
  Calendar,
  Hospital,
  Flask,
  MagnifyingGlass,
  Sparkle,
  ShoppingCart,
  UserCircle,
  Package,
  ListChecks,
  IdentificationBadge,
  Receipt,
} from '@phosphor-icons/react';
import type { Persona } from '@/types/portal';

export type SidebarIcon = ComponentType<any>;

export interface SidebarSubItem {
  label: string;
  href: string;
  icon?: SidebarIcon;
}

export interface SidebarItemConfig {
  icon: SidebarIcon;
  label: string;
  href: string;
  hasSubmenu?: boolean;
  subItems?: SidebarSubItem[];
  /** `exact` = only highlight on full path match (e.g. dashboard root). Default = prefix match for nested routes. */
  match?: 'exact' | 'prefix';
  /** Small pill next to label (e.g. Pro / Premium). */
  badge?: string;
}

export interface SidebarGroupConfig {
  title: string;
  items: SidebarItemConfig[];
}

/** Primary nav per workspace; hrefs must match real App Router segments. */
export const NAV_BY_PERSONA: Record<Persona, SidebarGroupConfig[]> = {
  patient: [
    {
      title: 'Overview',
      items: [
        { icon: SquaresFour, label: 'Dashboard', href: '/portal/patient', match: 'exact' },
        {
          icon: Sparkle,
          label: 'Sinachi AI',
          href: '/portal/patient/ai',
        },
      ],
    },
    {
      title: 'Care',
      items: [
        {
          icon: MagnifyingGlass,
          label: 'Find Provider',
          href: '/portal/patient/providers',
          hasSubmenu: true,
          subItems: [
            { label: 'Doctors', href: '/portal/patient/providers?type=Doctor' },
            { label: 'Hospitals', href: '/portal/patient/providers?type=Hospital' },
            { label: 'Pharmacies', href: '/portal/patient/providers?type=Pharmacy' },
            { label: 'Diagnostic centers', href: '/portal/patient/providers?type=Diagnostic%20Center' },
          ],
        },
        { icon: Calendar, label: 'Appointments', href: '/portal/patient/appointments' },
        { icon: Hospital, label: 'Medical Records', href: '/portal/patient/records' },
        { icon: Pulse, label: 'NCDs', href: '/portal/patient/ncds' },
        { icon: Users, label: 'Sinachi Tribe', href: '/portal/patient/tribe' },
        { icon: ShoppingCart, label: 'Market', href: '/portal/patient/marketplace' },
      ],
    },
  ],
  doctor: [
    {
      title: 'Clinical',
      items: [
        { icon: SquaresFour, label: 'Workspace', href: '/portal/doctor', match: 'exact' },
        { icon: Sparkle, label: 'Sinachi AI', href: '/portal/doctor/ai' },
      ],
    },
    {
      title: 'Practice',
      items: [
        { icon: Users, label: 'Patients', href: '/portal/doctor/patients' },
        { icon: Calendar, label: 'Schedule', href: '/portal/doctor/appointments' },
      ],
    },
  ],
  hospital: [
    {
      title: 'Facility',
      items: [
        { icon: SquaresFour, label: 'Overview', href: '/portal/hospital', match: 'exact' },
        { icon: IdentificationBadge, label: 'Staff', href: '/portal/hospital/staff' },
        { icon: Receipt, label: 'Billing', href: '/portal/hospital/billing' },
      ],
    },
  ],
  pharmacy: [
    {
      title: 'Operations',
      items: [
        { icon: SquaresFour, label: 'Overview', href: '/portal/pharmacy', match: 'exact' },
        { icon: ListChecks, label: 'Rx queue', href: '/portal/pharmacy/queue' },
        { icon: Package, label: 'Inventory', href: '/portal/pharmacy/inventory' },
      ],
    },
  ],
  diagnostic: [
    {
      title: 'Lab',
      items: [
        { icon: SquaresFour, label: 'Overview', href: '/portal/diagnostic', match: 'exact' },
        { icon: Flask, label: 'Test orders', href: '/portal/diagnostic/orders' },
        { icon: Pulse, label: 'Equipment', href: '/portal/diagnostic/equipment' },
      ],
    },
  ],
};

/** Shared routes: shown alone on neutral portal pages; appended on persona pages. */
export const commonPortalGroups: SidebarGroupConfig[] = [
  {
    title: 'System',
    items: [
      { icon: UserCircle, label: 'Profile', href: '/portal/profile' },
      { icon: Gear, label: 'Settings', href: '/portal/settings' },
      { icon: Question, label: 'Help', href: '/portal/help' },
    ],
  },
];
