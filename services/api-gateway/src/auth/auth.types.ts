export type Role = 'patient' | 'doctor' | 'admin';
export const ROLES: readonly Role[] = ['patient', 'doctor', 'admin'];

/** apps/client/types/portal.ts */
export type Persona =
  | 'patient'
  | 'doctor'
  | 'hospital'
  | 'pharmacy'
  | 'diagnostic';

/** apps/client/types/portal.ts `Profile` */
export interface Profile {
  id: string;
  persona: Persona;
  displayName: string;
  typeLabel: string;
  avatarUrl: string | null;
  initials: string;
  isPrimary?: boolean;
}

/** The signed-in user, as attached to the request and returned by /auth/login and /auth/me. */
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  /** Workspaces this person may switch to. */
  personas: Persona[];
  initials: string;
  avatarUrl: string | null;
  /** Rich persona profiles (display name, avatar) for the workspace switcher. */
  profiles: Profile[];
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  /** Workspaces the user can open. A routing hint for the web app; the API re-checks access. */
  personas?: string[];
}
