import type { Persona, Profile } from '@/types/portal';
import { PERSONAS } from '@/types/portal';
import { cookies } from 'next/headers';

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  avatarLabel: string;
  allowedPersonas: Persona[];
  profiles: Profile[];
}

/**
 * Derive the authenticated user and their allowed workspaces from the session.
 *
 * Today: reads a dev cookie / env-var and returns a mock user.
 * Tomorrow: decode a JWT / call an auth service to produce real claims.
 * The caller does not need to change when the source of truth switches.
 */
export async function getPortalUser(): Promise<PortalUser | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('session')?.value;

  if (process.env.NODE_ENV === 'development' && !sessionToken) {
    return getDevUser();
  }

  if (!sessionToken) return null;

  // TODO: Replace with real session decoding / auth-service call.
  // const claims = await verifySession(sessionToken);
  // return mapClaimsToPortalUser(claims);
  return getDevUser();
}

function getDevUser(): PortalUser {
  const raw = process.env.NEXT_PUBLIC_DEV_PERSONAS;
  let personas: Persona[] = [...PERSONAS];
  if (raw?.trim()) {
    const parsed = raw.split(',').map((s) => s.trim()).filter(
      (s): s is Persona => (PERSONAS as readonly string[]).includes(s),
    );
    if (parsed.length) personas = parsed;
  }

  const allProfiles: Profile[] = [
    {
      id: 'profile-patient-001',
      persona: 'patient' as const,
      displayName: 'Ashley Curtin',
      typeLabel: 'Patient',
      avatarUrl: 'https://i.pravatar.cc/150?u=ashley-patient',
      initials: 'AC',
      isPrimary: true,
    },
    {
      id: 'profile-doctor-001',
      persona: 'doctor' as const,
      displayName: 'Dr. Ashley Curtin',
      typeLabel: 'Doctor',
      avatarUrl: 'https://i.pravatar.cc/150?u=ashley-doctor',
      initials: 'AC',
    },
    {
      id: 'profile-hospital-001',
      persona: 'hospital' as const,
      displayName: 'Sinachi Medical Center',
      typeLabel: 'Hospital',
      avatarUrl: null,
      initials: 'SM',
    },
    {
      id: 'profile-pharmacy-001',
      persona: 'pharmacy' as const,
      displayName: 'Sinachi Pharmacy',
      typeLabel: 'Pharmacy',
      avatarUrl: null,
      initials: 'SP',
    },
    {
      id: 'profile-diagnostic-001',
      persona: 'diagnostic' as const,
      displayName: 'Sinachi Diagnostics',
      typeLabel: 'Diagnostic Center',
      avatarUrl: null,
      initials: 'SD',
    },
  ];

  const profiles = allProfiles.filter((p) => personas.includes(p.persona));

  return {
    id: 'dev-user-001',
    name: 'Ashley Curtin',
    email: 'ashley@sinachi.com',
    avatarLabel: 'AC',
    allowedPersonas: personas,
    profiles,
  };
}
