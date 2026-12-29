import type { Badge } from '@sinachi/ui';
import type { ComponentProps } from 'react';
import type { ApplicationStatus, ProviderStatus, Transaction, PatientStatus } from '../data/types';
import type { ServiceStatus } from '../data/system';

export type BadgeVariant = NonNullable<ComponentProps<typeof Badge>['variant']>;

interface StatusMeta {
  label: string;
  variant: BadgeVariant;
}

export const APPLICATION_STATUS: Record<ApplicationStatus, StatusMeta> = {
  pending: { label: 'Pending review', variant: 'outline' },
  info_requested: { label: 'Info requested', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'error' },
};

export const PROVIDER_STATUS: Record<ProviderStatus, StatusMeta> = {
  active: { label: 'Active', variant: 'success' },
  suspended: { label: 'Suspended', variant: 'error' },
};

export const PATIENT_STATUS: Record<PatientStatus, StatusMeta> = {
  active: { label: 'Active', variant: 'success' },
  inactive: { label: 'Inactive', variant: 'outline' },
};

export const SERVICE_STATUS: Record<ServiceStatus, StatusMeta> = {
  operational: { label: 'Operational', variant: 'success' },
  degraded: { label: 'Degraded', variant: 'warning' },
  outage: { label: 'Outage', variant: 'error' },
};

export function transactionStatus(t: Transaction): StatusMeta {
  if (t.status === 'flagged' && t.reviewed) return { label: 'Reviewed', variant: 'info' };
  const map: Record<Transaction['status'], StatusMeta> = {
    settled: { label: 'Settled', variant: 'success' },
    pending: { label: 'Pending', variant: 'outline' },
    refunded: { label: 'Refunded', variant: 'info' },
    flagged: { label: 'Flagged', variant: 'error' },
  };
  return map[t.status];
}
