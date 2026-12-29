/**
 * Mock account data for the shared portal pages (`/portal/profile`, `/portal/settings`).
 * Identity mirrors the dev user in `lib/auth/user-context.ts` (Ashley Curtin).
 * Swap these for API responses once the account service exists.
 */

export type Gender = 'female' | 'male' | 'non-binary' | 'prefer-not-to-say';

export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
];

export interface PersonalDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string; // ISO yyyy-mm-dd
  gender: Gender;
  address: string;
  city: string;
  country: string;
}

export const personalDetails: PersonalDetails = {
  firstName: 'Ashley',
  lastName: 'Curtin',
  email: 'ashley@sinachi.com',
  phone: '+234 803 555 0142',
  dateOfBirth: '1992-04-18',
  gender: 'female',
  address: '14 Admiralty Way, Lekki Phase 1',
  city: 'Lagos',
  country: 'Nigeria',
};

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export const emergencyContact: EmergencyContact = {
  name: 'Daniel Curtin',
  relationship: 'Spouse',
  phone: '+234 802 555 0199',
};

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const GENOTYPES = ['AA', 'AS', 'AC', 'SS', 'SC'] as const;
export type Genotype = (typeof GENOTYPES)[number];

export interface MedicalBasics {
  bloodGroup: BloodGroup;
  genotype: Genotype;
  heightCm: number;
  weightKg: number;
  allergies: string[];
  conditions: string[];
}

export const medicalBasics: MedicalBasics = {
  bloodGroup: 'O+',
  genotype: 'AA',
  heightCm: 168,
  weightKg: 64,
  allergies: ['Penicillin', 'Peanuts'],
  conditions: ['Mild asthma'],
};

export interface InsurancePlan {
  provider: string;
  plan: string;
  memberId: string;
  holder: string;
  validUntil: string;
  status: 'active' | 'expiring' | 'expired';
  primaryCareProvider: string;
  coverage: { label: string; detail: string }[];
}

export const insurancePlan: InsurancePlan = {
  provider: 'AXA Mansard Health',
  plan: 'Gold Family HMO',
  memberId: 'AXM-2291-0457-AC',
  holder: 'Ashley Curtin',
  validUntil: '2027-03-31',
  status: 'active',
  primaryCareProvider: 'Sinachi Medical Center, Lekki',
  coverage: [
    { label: 'Outpatient consultations', detail: 'Unlimited, ₦0 co-pay' },
    { label: 'Prescriptions', detail: '80% covered at partner pharmacies' },
    { label: 'Diagnostics & labs', detail: 'Up to ₦450,000 / year' },
    { label: 'Telehealth', detail: 'Included' },
  ],
};

export type VerificationState = 'verified' | 'pending' | 'action-required';

export interface VerificationStep {
  id: string;
  label: string;
  detail: string;
  state: VerificationState;
}

export const verificationSteps: VerificationStep[] = [
  { id: 'email', label: 'Email address', detail: 'Confirmed on 12 Jan 2026', state: 'verified' },
  { id: 'phone', label: 'Phone number', detail: 'Confirmed via SMS on 12 Jan 2026', state: 'verified' },
  { id: 'nin', label: 'National ID (NIN)', detail: 'Matched with NIMC records', state: 'verified' },
  { id: 'selfie', label: 'Selfie liveness check', detail: 'Required for controlled prescriptions', state: 'action-required' },
];

export type DeviceKind = 'desktop' | 'mobile' | 'tablet';

export interface ActiveSession {
  id: string;
  device: string;
  kind: DeviceKind;
  browser: string;
  location: string;
  lastActive: string;
  current?: boolean;
}

export const activeSessions: ActiveSession[] = [
  {
    id: 'sess-macbook',
    device: 'MacBook Pro',
    kind: 'desktop',
    browser: 'Chrome 131 · macOS',
    location: 'Lagos, Nigeria',
    lastActive: 'Active now',
    current: true,
  },
  {
    id: 'sess-iphone',
    device: 'iPhone 15',
    kind: 'mobile',
    browser: 'Sinachi app · iOS 18',
    location: 'Lagos, Nigeria',
    lastActive: '2 hours ago',
  },
  {
    id: 'sess-ipad',
    device: 'iPad Air',
    kind: 'tablet',
    browser: 'Safari · iPadOS 18',
    location: 'Abuja, Nigeria',
    lastActive: '3 days ago',
  },
  {
    id: 'sess-windows',
    device: 'Windows PC',
    kind: 'desktop',
    browser: 'Edge 130 · Windows 11',
    location: 'London, United Kingdom',
    lastActive: '12 days ago',
  },
];

export type NotificationTopic = 'appointments' | 'refills' | 'labResults' | 'tribeDigest' | 'marketing';
export type NotificationChannel = 'email' | 'sms' | 'push';

export const NOTIFICATION_TOPICS: { id: NotificationTopic; label: string; description: string }[] = [
  {
    id: 'appointments',
    label: 'Appointment reminders',
    description: '24 hours and 1 hour before every visit or teleconsult.',
  },
  {
    id: 'refills',
    label: 'Prescription refills',
    description: 'When a refill is due, ready for pickup or out for delivery.',
  },
  {
    id: 'labResults',
    label: 'Lab results',
    description: 'As soon as your results are reviewed by a clinician.',
  },
  {
    id: 'tribeDigest',
    label: 'Sinachi Tribe digest',
    description: 'A weekly round-up of community stories and wellness challenges.',
  },
  {
    id: 'marketing',
    label: 'Offers & product news',
    description: 'Occasional updates on new features and partner discounts.',
  },
];

export const NOTIFICATION_CHANNELS: { id: NotificationChannel; label: string; description: string }[] = [
  { id: 'email', label: 'Email', description: 'ashley@sinachi.com' },
  { id: 'sms', label: 'SMS', description: '+234 803 ••• 0142' },
  { id: 'push', label: 'Push', description: 'Sinachi mobile app' },
];
