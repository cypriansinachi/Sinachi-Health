import type { AuditEntry } from './types';

export type ServiceStatus = 'operational' | 'degraded' | 'outage';

export interface Service {
  id: string;
  name: string;
  description: string;
  uptime: number;
  p95Ms: number;
  status: ServiceStatus;
  region: string;
}

export const services: Service[] = [
  { id: 'api-gateway', name: 'api-gateway', description: 'Public and partner API edge', uptime: 99.98, p95Ms: 142, status: 'operational', region: 'af-south-1' },
  { id: 'auth', name: 'auth', description: 'Sign-in, sessions and OTP delivery', uptime: 99.99, p95Ms: 88, status: 'operational', region: 'af-south-1' },
  { id: 'records', name: 'records', description: 'Patient records and prescriptions', uptime: 99.95, p95Ms: 214, status: 'operational', region: 'af-south-1' },
  { id: 'payments', name: 'payments', description: 'Paystack and Flutterwave settlement', uptime: 99.71, p95Ms: 612, status: 'degraded', region: 'eu-west-1' },
  { id: 'notifications', name: 'notifications', description: 'SMS, WhatsApp and email', uptime: 99.92, p95Ms: 305, status: 'operational', region: 'eu-west-1' },
];

export const auditLog: AuditEntry[] = [
  { id: 'AUD-5512', actor: 'Adaeze Okafor', action: 'approved application', target: 'Dr. Ngozi Okonkwo', at: '2026-12-29T09:58:00+01:00' },
  { id: 'AUD-5511', actor: 'System', action: 'flagged transaction', target: 'TXN-90415', at: '2026-12-28T22:31:00+01:00' },
  { id: 'AUD-5510', actor: 'Kunle Adeyemi', action: 'suspended provider', target: 'Alpha Pharmacy, Wuse Market', at: '2026-12-28T18:04:00+01:00' },
  { id: 'AUD-5509', actor: 'Ifeoma Uche', action: 'requested more information from', target: 'MedPlus Pharmacy, Bodija', at: '2026-12-28T11:20:00+01:00' },
  { id: 'AUD-5508', actor: 'Adaeze Okafor', action: 'rejected application', target: 'Grace Family Clinic, Trans-Ekulu', at: '2026-12-27T15:42:00+01:00' },
  { id: 'AUD-5507', actor: 'Musa Ibrahim', action: 'rotated API key for', target: 'payments', at: '2026-12-27T09:15:00+01:00' },
  { id: 'AUD-5506', actor: 'Kunle Adeyemi', action: 'approved application', target: 'Afriglobal Medicare, Garki', at: '2026-12-26T14:30:00+01:00' },
  { id: 'AUD-5505', actor: 'Ifeoma Uche', action: 'issued refund for', target: 'TXN-90405', at: '2026-12-25T10:12:00+01:00' },
];
