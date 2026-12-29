/** apps/client/lib/portal/types.ts — the dashboard contract, unchanged unless noted. */
export type VitalKind =
  | 'bloodPressure'
  | 'heartRate'
  | 'glucose'
  | 'spo2'
  | 'weight';
export type TrendPeriod = '7d' | '30d' | '90d';

export interface HealthMetric {
  id: string;
  label: string;
  value: string;
  unit: string;
  status: 'normal' | 'good' | 'low' | 'high' | 'critical';
  iconKey:
    | 'heart'
    | 'drop'
    | 'lightning'
    | 'eye'
    | 'pressure'
    | 'lungs'
    | 'scale';
  kind?: VitalKind;
  measuredAt?: string;
  source?: string;
  series?: Record<TrendPeriod, number[]>;
  secondarySeries?: Record<TrendPeriod, number[]>;
}

export interface DashboardAppointment {
  id: string;
  title: string;
  doctorName: string;
  specialty: string;
  time: string;
  date: string;
  isActive: boolean;
  mode?: 'in-person' | 'video';
  location?: string;
  address?: string;
  durationMins?: number;
  prep?: string;
}

export interface MedicationDose {
  id: string;
  time: string;
  amount: string;
  note?: string;
  takenAt?: string;
}

export interface Prescription {
  id: string;
  name: string;
  instruction: string;
  schedule: { morning: boolean; afternoon: boolean; evening: boolean };
  doses?: MedicationDose[];
  purpose?: string;
  supplyDays?: number;
  /** API addition: the open refill request, if any. Not in the client type. */
  refill?: { id: string; status: string; requestedAt: string };
}

export interface DiagnosticResult {
  id: string;
  title: string;
  iconKey: string;
  feedbacks: { doctor: string; avatar: string; description: string }[];
  images: string[];
}

export interface PatientProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  dateOfBirth?: string;
  heightCm?: number;
}

export interface LabResult {
  id: string;
  title: string;
  summary: string;
  date: string;
  status: 'normal' | 'borderline' | 'abnormal' | 'improving';
  orderedBy: string;
}

export interface Condition {
  id: string;
  name: string;
  detail: string;
  since: string;
  status: 'active' | 'monitoring' | 'resolved';
}

export interface CareProgramme {
  id: string;
  name: string;
  condition: string;
  coach: string;
  progress: number;
  nextStep: string;
}

export interface PatientDashboardData {
  profile: PatientProfile;
  healthMetrics: HealthMetric[];
  appointments: DashboardAppointment[];
  prescriptions: Prescription[];
  diagnosticResults: Record<string, DiagnosticResult>;
  labResults?: LabResult[];
  conditions?: Condition[];
  allergies?: string[];
  carePlan?: CareProgramme[];
}
