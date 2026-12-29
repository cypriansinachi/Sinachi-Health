import { cookies } from 'next/headers';

/** Where the Sinachi API gateway (services/api-gateway) listens. Server-side only. */
export const GATEWAY_URL = process.env.API_GATEWAY_URL ?? 'http://localhost:4000/api';

/** The httpOnly cookie that holds the gateway JWT after sign-in. */
export const SESSION_COOKIE = 'session';
export const SESSION_MAX_AGE = 60 * 60 * 12;

/** A gateway JWT, as opposed to the old placeholder value. */
export function isGatewayToken(value: string | undefined): value is string {
  return !!value && value.split('.').length === 3;
}

export async function getSessionToken(): Promise<string | undefined> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return isGatewayToken(value) ? value : undefined;
}

export interface GatewayUser {
  id: string;
  email: string;
  name: string;
  role: 'patient' | 'doctor' | 'admin';
  personas: string[];
  initials: string;
  avatarUrl: string | null;
  profiles: {
    id: string;
    persona: string;
    displayName: string;
    typeLabel: string;
    avatarUrl: string | null;
    initials: string;
    isPrimary?: boolean;
  }[];
}

export type SignInResult =
  | { ok: true; token: string; user: GatewayUser }
  | { ok: false; reason: 'invalid' | 'unavailable' };

export async function gatewaySignIn(email: string, password: string): Promise<SignInResult> {
  try {
    const res = await fetch(`${GATEWAY_URL}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
      cache: 'no-store',
    });
    if (res.status === 400 || res.status === 401) return { ok: false, reason: 'invalid' };
    if (!res.ok) return { ok: false, reason: 'unavailable' };
    const data = (await res.json()) as { token: string; user: GatewayUser };
    return { ok: true, token: data.token, user: data.user };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

/** The signed-in user, or null when the token is missing, expired or the gateway is down. */
export async function gatewayMe(token: string): Promise<GatewayUser | null> {
  try {
    const res = await fetch(`${GATEWAY_URL}/auth/me`, {
      headers: { authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as GatewayUser;
  } catch {
    return null;
  }
}
