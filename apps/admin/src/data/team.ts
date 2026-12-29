export type TeamRole = 'Owner' | 'Admin' | 'Reviewer' | 'Finance' | 'Read only';
export const TEAM_ROLES: readonly TeamRole[] = ['Owner', 'Admin', 'Reviewer', 'Finance', 'Read only'];

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  lastActive: string;
}

export const CURRENT_ADMIN = {
  name: 'Adaeze Okafor',
  email: 'adaeze.okafor@sinachi.health',
  role: 'Owner' as TeamRole,
  phone: '+2348034561290',
};

export const teamMembers: TeamMember[] = [
  { id: 'USR-01', name: 'Adaeze Okafor', email: 'adaeze.okafor@sinachi.health', role: 'Owner', lastActive: '2026-12-29T10:28:00+01:00' },
  { id: 'USR-02', name: 'Kunle Adeyemi', email: 'kunle.adeyemi@sinachi.health', role: 'Admin', lastActive: '2026-12-29T08:41:00+01:00' },
  { id: 'USR-03', name: 'Ifeoma Uche', email: 'ifeoma.uche@sinachi.health', role: 'Reviewer', lastActive: '2026-12-28T17:12:00+01:00' },
  { id: 'USR-04', name: 'Musa Ibrahim', email: 'musa.ibrahim@sinachi.health', role: 'Finance', lastActive: '2026-12-27T13:05:00+01:00' },
  { id: 'USR-05', name: 'Tolu Ogundipe', email: 'tolu.ogundipe@sinachi.health', role: 'Read only', lastActive: '2026-12-20T09:30:00+01:00' },
];
