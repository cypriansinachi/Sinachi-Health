/**
 * Portal data domain types — patient-first.
 *
 * These types define the contract between UI and data layer.
 * Mock fixtures and real API adapters both produce these shapes.
 */

export interface HealthMetric {
  id: string;
  label: string;
  value: string;
  unit: string;
  status: 'normal' | 'good' | 'low' | 'high' | 'critical';
  iconKey: 'heart' | 'drop' | 'lightning' | 'eye' | 'pressure' | 'lungs' | 'scale';
  /** Which vital this is — drives status logic and formatting on the dashboard. */
  kind?: VitalKind;
  /** When the latest reading was taken, e.g. "Today, 07:40". */
  measuredAt?: string;
  /** Where the reading came from, e.g. "Home monitor". */
  source?: string;
  /** Reading history per period, oldest → newest. The last point is the latest value. */
  series?: Record<TrendPeriod, number[]>;
  /** Second line for paired vitals (diastolic blood pressure). */
  secondarySeries?: Record<TrendPeriod, number[]>;
}

export type VitalKind = 'bloodPressure' | 'heartRate' | 'glucose' | 'spo2' | 'weight';
export type TrendPeriod = '7d' | '30d' | '90d';

export interface Appointment {
  id: string;
  title: string;
  doctorName: string;
  specialty: string;
  time: string;
  date: string;
  isActive: boolean;
  mode?: 'in-person' | 'video';
  /** Facility and address for in-person visits. */
  location?: string;
  address?: string;
  durationMins?: number;
  /** Preparation instructions shown to the patient. */
  prep?: string;
}

export interface Prescription {
  id: string;
  name: string;
  instruction: string;
  schedule: {
    morning: boolean;
    afternoon: boolean;
    evening: boolean;
  };
  /** Today's doses for the dashboard checklist. */
  doses?: MedicationDose[];
  /** What the medication is for, e.g. "Blood pressure". */
  purpose?: string;
  /** Remaining supply in days — drives refill warnings. */
  supplyDays?: number;
}

export interface MedicationDose {
  id: string;
  /** 24h time, e.g. "08:00". */
  time: string;
  amount: string;
  note?: string;
  /** Taken time if the dose was already logged today, e.g. "08:05". */
  takenAt?: string;
}

export interface DoctorFeedback {
  doctor: string;
  avatar: string;
  description: string;
}

export interface DiagnosticResult {
  id: string;
  title: string;
  iconKey: string;
  feedbacks: DoctorFeedback[];
  images: string[];
}

export interface PatientProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  dateOfBirth?: string;
  /** Used to derive BMI from weight readings. */
  heightCm?: number;
}

export interface LabResult {
  id: string;
  title: string;
  /** Key values in plain language, e.g. "LDL 3.1 mmol/L · HDL 1.4 mmol/L". */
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
  appointments: Appointment[];
  prescriptions: Prescription[];
  diagnosticResults: Record<string, DiagnosticResult>;
  labResults?: LabResult[];
  conditions?: Condition[];
  allergies?: string[];
  carePlan?: CareProgramme[];
}

/** Generic async result envelope used by all portal loaders. */
export type AsyncResult<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string }
  | { status: 'empty' }
  | { status: 'denied'; reason: string };
