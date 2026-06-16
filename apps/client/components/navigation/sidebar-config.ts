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
  Pill,
  Flask,
  MagnifyingGlass,
  Sparkle,
  ShoppingCart,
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
        { icon: SquaresFour, label: 'Dashboard (Overview)', href: '/portal/patient', match: 'exact' },
        {
          icon: Sparkle,
          label: 'Sinachi AI',
          href: '/portal/patient/ai',
          badge: 'Pro',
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
            { label: 'Find Doctor', href: '/portal/patient/providers' },
            { label: 'Find Hospital', href: '/portal/patient/providers' },
            { label: 'Find Pharmacy', href: '/portal/patient/providers' },
            { label: 'Find Diagnostic Center', href: '/portal/patient/providers' },
          ],
        },
        { icon: Calendar, label: 'Appointments', href: '/portal/patient/appointments' },
        { icon: Hospital, label: 'Medical Records', href: '/portal/patient/records' },
        { icon: Pulse, label: 'NCDs', href: '/portal/patient/ncds' },
        { icon: Users, label: 'Sinachi Tribe', href: '/portal/patient/tribe' },
        { icon: ShoppingCart, label: 'Care Market', href: '/portal/patient/marketplace', badge: 'New' },
      ],
    },
  ],
  doctor: [
    {
      title: 'Clinical',
      items: [
        { icon: SquaresFour, label: 'Workspace', href: '/portal/doctor', match: 'exact' },
        {
          icon: Sparkle,
          label: 'Sinachi AI',
          href: '/portal/doctor/ai',
          badge: 'Pro',
        },
      ],
    },
    {
      title: 'Practice',
      items: [
        { icon: Users, label: 'Patients', href: '/portal/doctor' },
        { icon: Calendar, label: 'Schedule', href: '/portal/doctor/appointments' },
      ],
    },
  ],
  hospital: [
    {
      title: 'Facility',
      items: [{ icon: Hospital, label: 'Admin Dashboard', href: '/portal/hospital' }],
    },
  ],
  pharmacy: [
    {
      title: 'Operations',
      items: [{ icon: Pill, label: 'Pharmacy Center', href: '/portal/pharmacy' }],
    },
  ],
  diagnostic: [
    {
      title: 'Lab',
      items: [{ icon: Flask, label: 'Results Command', href: '/portal/diagnostic' }],
    },
    {
      title: 'Intelligence',
      items: [{ icon: Pulse, label: 'Pipeline', href: '/portal/diagnostic' }],
    },
  ],
};

/** Shared routes: shown alone on neutral portal pages; appended on persona pages. */
export const commonPortalGroups: SidebarGroupConfig[] = [
  {
    title: 'System',
    items: [
      { icon: Question, label: 'Support Center', href: '/portal/help' },
      { icon: Gear, label: 'General Settings', href: '/portal/settings' },
    ],
  },
];
