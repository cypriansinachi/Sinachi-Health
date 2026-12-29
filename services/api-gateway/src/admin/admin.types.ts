/** apps/admin/src/data/types.ts (+ overview.ts, team.ts) */
export type City =
  | 'Lagos'
  | 'Abuja'
  | 'Port Harcourt'
  | 'Ibadan'
  | 'Enugu'
  | 'Kano';
export type ProviderType = 'doctor' | 'hospital' | 'pharmacy' | 'diagnostic';
export type ApplicationStatus =
  | 'pending'
  | 'info_requested'
  | 'approved'
  | 'rejected';
export const APPLICATION_DECISIONS = [
  'approved',
  'rejected',
  'info_requested',
] as const;
export type ApplicationDecision = (typeof APPLICATION_DECISIONS)[number];

export interface ApplicationDocument {
  label: string;
  value: string;
  verified: boolean;
}

export interface Application {
  id: string;
  name: string;
  type: ProviderType;
  detail: string;
  city: City;
  contactName: string;
  email: string;
  submittedAt: string;
  status: ApplicationStatus;
  documents: ApplicationDocument[];
  note?: string;
}

export interface Patient {
  id: string;
  name: string;
  city: City;
  phone: string;
  plan: 'Basic' | 'Family' | 'Premium' | 'Corporate';
  lastVisit: string;
  status: 'active' | 'inactive';
}

export interface Transaction {
  id: string;
  kind: 'consultation' | 'pharmacy' | 'lab';
  patient: string;
  provider: string;
  amount: number;
  method: 'Card' | 'Bank transfer' | 'USSD' | 'HMO';
  status: 'settled' | 'pending' | 'refunded' | 'flagged';
  createdAt: string;
  flagReason?: string;
  reviewed?: boolean;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  section: 'verifications' | 'transactions' | 'system' | 'providers';
}

export type TeamRole = 'Owner' | 'Admin' | 'Reviewer' | 'Finance' | 'Read only';
export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  lastActive: string;
}

/** apps/admin/src/data/overview.ts */
export interface WeeklyPoint {
  weekOf: string;
  consultations: number;
}

/** GET /admin/overview: `weeklyConsultations` is overview.ts; `stats` replaces the hard-coded overview constants. */
export interface AdminOverview {
  weeklyConsultations: WeeklyPoint[];
  stats: {
    gmvThisMonth: number;
    gmvLastMonth: number;
    /** e.g. "+12.4%"; null when last month had no GMV. */
    gmvDelta: string | null;
    registeredPatients: number;
    newPatientsThisMonth: number;
    activeFacilities: number;
    suspendedFacilities: number;
    openApplications: number;
    overdueApplications: number;
    verificationSlaDays: number;
    flaggedTransactions: number;
    /** Last full week vs the one before, in percent (one decimal). */
    consultationsWeekChange: number | null;
  };
}
