import {
  CreditCard,
  Gear,
  Hospital,
  Pulse,
  SealCheck,
  SquaresFour,
  Users,
  type Icon,
} from '@phosphor-icons/react';
import type { SectionId } from '../../lib/params';

export interface NavItem {
  id: SectionId;
  label: string;
  icon: Icon;
  description: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Operations',
    items: [
      { id: 'overview', label: 'Overview', icon: SquaresFour, description: 'Platform health at a glance' },
      { id: 'verifications', label: 'Verifications', icon: SealCheck, description: 'Provider applications awaiting review' },
      { id: 'providers', label: 'Providers', icon: Hospital, description: 'Facilities and doctors on the platform' },
      { id: 'patients', label: 'Patients', icon: Users, description: 'Registered patient accounts' },
    ],
  },
  {
    title: 'Finance',
    items: [{ id: 'transactions', label: 'Transactions', icon: CreditCard, description: 'Payments across consultations, pharmacy and labs' }],
  },
  {
    title: 'Platform',
    items: [
      { id: 'system', label: 'System', icon: Pulse, description: 'Service health and audit trail' },
      { id: 'settings', label: 'Settings', icon: Gear, description: 'Profile, team and preferences' },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);
