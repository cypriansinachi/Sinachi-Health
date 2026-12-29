import type { Persona, Profile } from '@/types/portal';
import { isPersona, PERSONAS } from '@/types/portal';
import { cache } from 'react';
import { gatewayMe, getSessionToken, type GatewayUser } from '@/lib/gateway/server';

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  avatarLabel: string;
  allowedPersonas: Persona[];
  profiles: Profile[];
}

/**
 * The signed-in user and their workspaces, from the API gateway session.
 *
 * The session cookie holds the gateway JWT set at sign-in; `/auth/me` resolves it.
 * In development, a missing session (or an unreachable gateway) falls back to the
 * demo user so the portal still opens without the backend running.
 */
export const getPortalUser = cache(async (): Promise<PortalUser | null> => {
  const isDev = process.env.NODE_ENV === 'development';
  const token = await getSessionToken();
  if (!token) return isDev ? getDevUser() : null;

  const user = await gatewayMe(token);
  if (user) return fromGatewayUser(user);
  return isDev ? getDevUser() : null;
});

function fromGatewayUser(user: GatewayUser): PortalUser {
  const allowedPersonas = user.personas.filter(isPersona);
  const profiles: Profile[] = user.profiles
    .filter((p) => isPersona(p.persona))
    .map((p) => ({
      id: p.id,
      persona: p.persona as Persona,
      displayName: p.displayName,
      typeLabel: p.typeLabel,
      avatarUrl: p.avatarUrl,
      initials: p.initials,
      ...(p.isPrimary ? { isPrimary: true } : {}),
    }));
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarLabel: user.initials,
    allowedPersonas: allowedPersonas.length ? allowedPersonas : ['patient'],
    profiles,
  };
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
