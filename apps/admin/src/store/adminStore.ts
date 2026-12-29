import { create } from 'zustand';
import { api } from '../lib/api';
import type { TeamMember } from '../data/team';
import type { WeeklyPoint } from '../data/overview';
import type {
  Application,
  ApplicationStatus,
  AuditEntry,
  Notification,
  Patient,
  Provider,
  ProviderStatus,
  Transaction,
} from '../data/types';

export interface OverviewStats {
  gmvThisMonth: number;
  gmvLastMonth: number;
  gmvDelta: string | null;
  registeredPatients: number;
  newPatientsThisMonth: number;
  activeFacilities: number;
  suspendedFacilities: number;
  openApplications: number;
  overdueApplications: number;
  verificationSlaDays: number;
  flaggedTransactions: number;
  consultationsWeekChange: number | null;
}

export interface Overview {
  weeklyConsultations: WeeklyPoint[];
  stats: OverviewStats;
}

/**
 * The backoffice's view of the Sinachi API. Everything loads once after sign-in;
 * each decision is saved to the server first, then reflected here, and the audit
 * trail is re-read so Overview and System show what just happened.
 */
interface AdminState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  applications: Application[];
  providers: Provider[];
  transactions: Transaction[];
  audit: AuditEntry[];
  notifications: Notification[];
  patients: Patient[];
  team: TeamMember[];
  overview: Overview | null;
  /** Last failed save, shown as a toast until dismissed. */
  actionError: string | null;

  load: () => Promise<void>;
  /** Each action resolves to whether the server accepted it. */
  setApplicationStatus: (id: string, status: Exclude<ApplicationStatus, 'pending'>, note?: string) => Promise<boolean>;
  setProviderStatus: (id: string, status: ProviderStatus) => Promise<boolean>;
  markTransactionReviewed: (id: string) => Promise<boolean>;
  markNotificationRead: (id: string) => Promise<boolean>;
  markAllNotificationsRead: () => Promise<boolean>;
  dismissError: () => void;
  /** Forget everything, e.g. on sign-out, so the next admin loads fresh. */
  reset: () => void;
}

const replace = <T extends { id: string }>(list: T[], next: T) => list.map((item) => (item.id === next.id ? next : item));

export const useAdminStore = create<AdminState>((set, get) => {
  /** Run a save; on failure keep the screen as it was and surface the reason. */
  const attempt = async (work: () => Promise<void>, failure: string): Promise<boolean> => {
    try {
      await work();
      return true;
    } catch (error) {
      set({ actionError: error instanceof Error && error.message ? `${failure} ${error.message}` : failure });
      return false;
    }
  };

  /** Re-read the lists a decision can change. */
  const refresh = async (parts: ('providers' | 'audit' | 'overview')[]) => {
    const [providers, audit, overview] = await Promise.all([
      parts.includes('providers') ? api<Provider[]>('/admin/providers') : null,
      parts.includes('audit') ? api<AuditEntry[]>('/admin/audit') : null,
      parts.includes('overview') ? api<Overview>('/admin/overview') : null,
    ]);
    set((state) => ({
      providers: providers ?? state.providers,
      audit: audit ?? state.audit,
      overview: overview ?? state.overview,
    }));
  };

  return {
    status: 'idle',
    error: null,
    applications: [],
    providers: [],
    transactions: [],
    audit: [],
    notifications: [],
    patients: [],
    team: [],
    overview: null,
    actionError: null,
    dismissError: () => set({ actionError: null }),
    reset: () =>
      set({
        status: 'idle',
        error: null,
        actionError: null,
        applications: [],
        providers: [],
        transactions: [],
        audit: [],
        notifications: [],
        patients: [],
        team: [],
        overview: null,
      }),

    load: async () => {
      if (get().status === 'loading') return;
      set({ status: 'loading', error: null });
      try {
        const [applications, providers, transactions, audit, notifications, patients, team, overview] = await Promise.all([
          api<Application[]>('/admin/applications'),
          api<Provider[]>('/admin/providers'),
          api<Transaction[]>('/admin/transactions'),
          api<AuditEntry[]>('/admin/audit'),
          api<Notification[]>('/admin/notifications'),
          api<Patient[]>('/admin/patients'),
          api<TeamMember[]>('/admin/team'),
          api<Overview>('/admin/overview'),
        ]);
        set({ status: 'ready', applications, providers, transactions, audit, notifications, patients, team, overview });
      } catch (error) {
        set({ status: 'error', error: error instanceof Error ? error.message : 'Couldn’t load the backoffice.' });
      }
    },

    setApplicationStatus: (id, status, note) => attempt(async () => {
      const updated = await api<Application>(`/admin/applications/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(note?.trim() ? { status, note: note.trim() } : { status }),
      });
      set((state) => ({ applications: replace(state.applications, updated) }));
      // Approving onboards the applicant into the provider directory.
      await refresh(status === 'approved' ? ['providers', 'audit', 'overview'] : ['audit', 'overview']);
    }, 'Couldn’t save that decision.'),

    setProviderStatus: (id, status) => attempt(async () => {
      const updated = await api<Provider>(`/admin/providers/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      set((state) => ({ providers: replace(state.providers, updated) }));
      await refresh(['audit', 'overview']);
    }, 'Couldn’t update the provider.'),

    markTransactionReviewed: (id) => attempt(async () => {
      const updated = await api<Transaction>(`/admin/transactions/${encodeURIComponent(id)}/review`, { method: 'PATCH' });
      set((state) => ({ transactions: replace(state.transactions, updated) }));
      await refresh(['audit', 'overview']);
    }, 'Couldn’t mark it reviewed.'),

    markNotificationRead: (id) => attempt(async () => {
      set((state) => ({ notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
      await api(`/admin/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
    }, 'Couldn’t update notifications.'),

    markAllNotificationsRead: () => attempt(async () => {
      set((state) => ({ notifications: state.notifications.map((n) => ({ ...n, read: true })) }));
      await api('/admin/notifications/read-all', { method: 'POST' });
    }, 'Couldn’t update notifications.'),
  };
});

// ─── Derived selectors ───────────────────────────────────────────────────────

export const isOpenApplication = (a: Application) => a.status === 'pending' || a.status === 'info_requested';
export const needsReview = (t: Transaction) => t.status === 'flagged' && !t.reviewed;
