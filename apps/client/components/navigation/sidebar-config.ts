/* eslint-disable @typescript-eslint/no-explicit-any -- Phosphor icon props are narrower than our config type */
import type { ComponentType } from 'react';
import {
  SquaresFour,
  Pulse,
  Gear,
  User,
  Question,
  Users,
  Calendar,
  Hospital,
  Pill,
  Flask,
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
      items: [{ icon: SquaresFour, label: 'Health Dashboard', href: '/portal/patient' }],
    },
  ],
  doctor: [
    {
      title: 'Clinical',
      items: [{ icon: SquaresFour, label: 'Workspace', href: '/portal/doctor' }],
    },
    {
      title: 'Practice',
      items: [
        { icon: Users, label: 'Patients', href: '/portal/doctor' },
        { icon: Calendar, label: 'Schedule', href: '/portal/doctor' },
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
      { icon: User, label: 'My Profile', href: '/portal/profile' },
    ],
  },
];
