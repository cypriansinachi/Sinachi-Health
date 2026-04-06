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
  iconKey: 'heart' | 'drop' | 'lightning' | 'eye';
}

export interface Appointment {
  id: string;
  title: string;
  doctorName: string;
  specialty: string;
  time: string;
  date: string;
  isActive: boolean;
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
}

export interface PatientDashboardData {
  profile: PatientProfile;
  healthMetrics: HealthMetric[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  diagnosticResults: Record<string, DiagnosticResult>;
}

/** Generic async result envelope used by all portal loaders. */
export type AsyncResult<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string }
  | { status: 'empty' }
  | { status: 'denied'; reason: string };
