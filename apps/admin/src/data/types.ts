export type City = 'Lagos' | 'Abuja' | 'Port Harcourt' | 'Ibadan' | 'Enugu' | 'Kano';
export const CITIES: readonly City[] = ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Enugu', 'Kano'];

export type ProviderType = 'doctor' | 'hospital' | 'pharmacy' | 'diagnostic';

export const PROVIDER_TYPE_LABEL: Record<ProviderType, string> = {
  doctor: 'Doctor',
  hospital: 'Hospital',
  pharmacy: 'Pharmacy',
  diagnostic: 'Diagnostic centre',
};

export type ApplicationStatus = 'pending' | 'info_requested' | 'approved' | 'rejected';

export interface ApplicationDocument {
  label: string;
  value: string;
  /** Whether the number was matched against the issuing registry. */
  verified: boolean;
}

export interface Application {
  id: string;
  name: string;
  type: ProviderType;
  /** Specialty for doctors, service line for facilities. */
  detail: string;
  city: City;
  contactName: string;
  email: string;
  submittedAt: string;
  status: ApplicationStatus;
  documents: ApplicationDocument[];
  note?: string;
}

export type ProviderStatus = 'active' | 'suspended';

export interface Provider {
  id: string;
  name: string;
  type: ProviderType;
  detail: string;
  city: City;
  status: ProviderStatus;
  rating: number;
  reviews: number;
  joinedAt: string;
  /** Consultations, orders or tests completed in the last 30 days. */
  volume30d: number;
  email: string;
}

export type PatientPlan = 'Basic' | 'Family' | 'Premium' | 'Corporate';
export type PatientStatus = 'active' | 'inactive';

export interface Patient {
  id: string;
  name: string;
  city: City;
  phone: string;
  plan: PatientPlan;
  lastVisit: string;
  status: PatientStatus;
}

export type TransactionKind = 'consultation' | 'pharmacy' | 'lab';
export type TransactionStatus = 'settled' | 'pending' | 'refunded' | 'flagged';

export const TRANSACTION_KIND_LABEL: Record<TransactionKind, string> = {
  consultation: 'Consultation',
  pharmacy: 'Pharmacy order',
  lab: 'Lab test',
};

export interface Transaction {
  id: string;
  kind: TransactionKind;
  patient: string;
  provider: string;
  amount: number;
  method: 'Card' | 'Bank transfer' | 'USSD' | 'HMO';
  status: TransactionStatus;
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

export interface Notification {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  section: 'verifications' | 'transactions' | 'system' | 'providers';
}
