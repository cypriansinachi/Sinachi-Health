import { isPersona, PERSONAS, type Persona, type Profile } from '@/types/portal';

/**
 * Comma-separated list in NEXT_PUBLIC_DEV_PERSONAS (e.g. "patient,doctor").
 * Swap this source for session-derived allowed workspaces when auth exists.
 */
export function getAllowedPersonas(): Persona[] {
  const raw = process.env.NEXT_PUBLIC_DEV_PERSONAS;
  if (!raw?.trim()) return [...PERSONAS];
  const parsed = raw
    .split(',')
    .map((s) => s.trim())
    .filter(isPersona);
  return parsed.length > 0 ? parsed : [...PERSONAS];
}

const DEV_PROFILES: Record<Persona, Profile> = {
  patient: {
    id: 'profile-patient-001',
    persona: 'patient',
    displayName: 'Ashley Curtin',
    typeLabel: 'Patient',
    avatarUrl: 'https://i.pravatar.cc/150?u=ashley-patient',
    initials: 'AC',
    isPrimary: true,
  },
  doctor: {
    id: 'profile-doctor-001',
    persona: 'doctor',
    displayName: 'Dr. Ashley Curtin',
    typeLabel: 'Doctor',
    avatarUrl: 'https://i.pravatar.cc/150?u=ashley-doctor',
    initials: 'AC',
  },
  hospital: {
    id: 'profile-hospital-001',
    persona: 'hospital',
    displayName: 'Sinachi Medical Center',
    typeLabel: 'Hospital',
    avatarUrl: null,
    initials: 'SM',
  },
  pharmacy: {
    id: 'profile-pharmacy-001',
    persona: 'pharmacy',
    displayName: 'Sinachi Pharmacy',
    typeLabel: 'Pharmacy',
    avatarUrl: null,
    initials: 'SP',
  },
  diagnostic: {
    id: 'profile-diagnostic-001',
    persona: 'diagnostic',
    displayName: 'Sinachi Diagnostics',
    typeLabel: 'Diagnostic Center',
    avatarUrl: null,
    initials: 'SD',
  },
};

/**
 * Returns the rich profile objects for all allowed personas.
 * Today: mock dev profiles. Tomorrow: session-derived.
 */
export function getAllowedProfiles(): Profile[] {
  const allowed = getAllowedPersonas();
  return allowed.map((p) => DEV_PROFILES[p]);
}

/**
 * Get a specific profile by persona type.
 */
export function getProfileByPersona(persona: Persona): Profile {
  return DEV_PROFILES[persona];
}
