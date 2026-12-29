import { create } from 'zustand';

/** Base URL of the Sinachi API gateway. */
export const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:4000/api';

const STORAGE_KEY = 'sinachi-admin-session';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  initials?: string;
}

export interface AdminSession {
  token: string;
  user: AdminUser;
}

function readStoredSession(): AdminSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    return parsed?.token && parsed.user?.role === 'admin' ? parsed : null;
  } catch {
    return null;
  }
}

interface SessionState {
  session: AdminSession | null;
  setSession: (session: AdminSession) => void;
  signOut: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  session: readStoredSession(),
  setSession: (session) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    set({ session });
  },
  signOut: () => {
    window.localStorage.removeItem(STORAGE_KEY);
    set({ session: null });
  },
}));

export class SignInError extends Error {}

/** Trim and drop a `mailto:` prefix that sneaks in when an address is copied from a link. */
export function normalizeEmail(value: string): string {
  return value.trim().replace(/^mailto:/i, '').trim().toLowerCase();
}

/** Sign in against the gateway. Only admin accounts may enter the backoffice. */
export async function signIn(email: string, password: string): Promise<AdminSession> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizeEmail(email), password }),
    });
  } catch {
    throw new SignInError('Can’t reach the Sinachi server. Check that the API is running and try again.');
  }
  if (response.status === 401 || response.status === 400) {
    throw new SignInError('That email and password don’t match an account.');
  }
  if (!response.ok) throw new SignInError('Something went wrong signing in. Try again in a moment.');

  const session = (await response.json()) as AdminSession;
  if (session.user?.role !== 'admin') {
    throw new SignInError('This account doesn’t have admin access.');
  }
  useSessionStore.getState().setSession(session);
  return session;
}
