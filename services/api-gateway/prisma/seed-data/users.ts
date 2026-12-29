/**
 * Demo accounts. Persona profiles are copied from apps/client/lib/allowed-personas.ts
 * (DEV_PROFILES); the admin identity from apps/admin/src/data/team.ts (CURRENT_ADMIN).
 * All three demo logins use DEMO_PASSWORD.
 */

export const DEMO_PASSWORD = 'sinachi-demo';

export type Persona =
  | 'patient'
  | 'doctor'
  | 'hospital'
  | 'pharmacy'
  | 'diagnostic';

export interface Profile {
  id: string;
  persona: Persona;
  displayName: string;
  typeLabel: string;
  avatarUrl: string | null;
  initials: string;
  isPrimary?: boolean;
}

export const ashleyProfiles: Profile[] = [
  {
    id: 'profile-patient-001',
    persona: 'patient',
    displayName: 'Ashley Curtin',
    typeLabel: 'Patient',
    avatarUrl: 'https://i.pravatar.cc/150?u=ashley-patient',
    initials: 'AC',
    isPrimary: true,
  },
  {
    id: 'profile-doctor-001',
    persona: 'doctor',
    displayName: 'Dr. Ashley Curtin',
    typeLabel: 'Doctor',
    avatarUrl: 'https://i.pravatar.cc/150?u=ashley-doctor',
    initials: 'AC',
  },
  {
    id: 'profile-hospital-001',
    persona: 'hospital',
    displayName: 'Sinachi Medical Center',
    typeLabel: 'Hospital',
    avatarUrl: null,
    initials: 'SM',
  },
  {
    id: 'profile-pharmacy-001',
    persona: 'pharmacy',
    displayName: 'Sinachi Pharmacy',
    typeLabel: 'Pharmacy',
    avatarUrl: null,
    initials: 'SP',
  },
  {
    id: 'profile-diagnostic-001',
    persona: 'diagnostic',
    displayName: 'Sinachi Diagnostics',
    typeLabel: 'Diagnostic Center',
    avatarUrl: null,
    initials: 'SD',
  },
];

export const demoUsers = {
  ashley: {
    id: 'user-ashley',
    email: 'ashley@sinachi.com',
    name: 'Ashley Curtin',
    role: 'patient',
    initials: 'AC',
    avatarUrl: 'https://i.pravatar.cc/150?u=ashley-patient',
    phone: '+2348035550142',
    profiles: ashleyProfiles,
  },
  damian: {
    id: 'user-damian',
    email: 'damian.lewis@sinachi.com',
    name: 'Dr. Damian Lewis',
    role: 'doctor',
    initials: 'DL',
    avatarUrl: 'https://i.pravatar.cc/150?u=damian-lewis',
    phone: '+2348025550177',
    profiles: [
      {
        id: 'profile-doctor-damian',
        persona: 'doctor',
        displayName: 'Dr. Damian Lewis',
        typeLabel: 'Doctor',
        avatarUrl: 'https://i.pravatar.cc/150?u=damian-lewis',
        initials: 'DL',
        isPrimary: true,
      },
    ] as Profile[],
  },
  /** CURRENT_ADMIN from apps/admin/src/data/team.ts, signing in as admin@sinachi.com. */
  admin: {
    id: 'USR-01',
    email: 'admin@sinachi.com',
    name: 'Adaeze Okafor',
    role: 'admin',
    initials: 'AO',
    avatarUrl: null,
    phone: '+2348034561290',
    teamRole: 'Owner',
    profiles: [] as Profile[],
  },
};

/**
 * Dr. Damian Lewis in the provider directory (not in the client mock; added so the
 * doctor who appears on Ashley's dashboard is a real, bookable provider).
 */
export const damianProvider = {
  id: 'provider-damian-lewis',
  name: 'Dr. Damian Lewis',
  type: 'doctor',
  detail: 'Cardiology',
  city: 'Lagos',
  rating: 4.9,
  reviews: 184,
  joinedAtDaysAgo: 420,
  volume30d: 96,
  email: 'damian.lewis@sinachi.com',
  specialty: 'Cardiologist',
  facility: 'Lagoon Specialist Hospital',
  area: 'Lagos Island',
  address: '12 Broad Street, Lagos Island',
  distanceKm: 6.4,
  nextSlot: 'Tomorrow, 11:00 AM',
  nextSlotInHours: 22,
  hours: 'Mon – Fri, 9:00 AM – 5:00 PM',
  languages: ['English', 'Yoruba'],
  hmos: ['NHIA', 'Harmony HMO', 'Sinachi Care+'],
  fee: 25000,
  telehealth: true,
  verified: true,
  about:
    'Consultant cardiologist leading the hypertension review clinic at Lagoon Specialist Hospital. Reviews home blood pressure logs and ECGs, and follows up by video.',
  services: ['Hypertension clinic', 'ECG review', 'Lipid management'],
  yearsExperience: 12,
};

/** Booking option for Dr. Lewis, listed before the client mock's bookableProviders. */
export const damianBookable = {
  id: 'prov-lewis',
  name: 'Dr. Damian Lewis',
  subtitle: 'Cardiology',
  careSetting: 'Clinic',
  modes: ['in_person', 'video'] as ('in_person' | 'video')[],
  location: 'Lagoon Specialist Hospital, 12 Broad Street, Lagos Island',
  fee: 25000,
  nextAvailable: 'Next slot tomorrow',
};

/** Ashley on Dr. Lewis's panel, so he can schedule her from the doctor board. */
export const ashleyOnDamianPanel = {
  id: 'pat-curtin',
  name: 'Ashley Curtin',
  careSetting: 'Clinic',
  modes: ['in_person', 'video'] as ('in_person' | 'video')[],
  location: 'Lagoon Specialist Hospital, 12 Broad Street, Lagos Island',
  fee: 0,
  nextAvailable: 'Last seen 2 Dec',
};

/** The past Care Market order behind the "Order delivered" notification. */
export const ashleyPastOrder = {
  id: 'ord-bp-monitor',
  transactionId: 'TXN-90403',
  productId: 'prod-bp-monitor-omron-lite',
  qty: 1,
  daysAgo: 4,
};
