import { API_URL, useSessionStore } from './session';

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** JSON request to the gateway with the admin's token. A 401 ends the session. */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = useSessionStore.getState().session?.token;
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError('Can’t reach the Sinachi server.', 0);
  }
  if (response.status === 401) {
    useSessionStore.getState().signOut();
    throw new ApiError('Your session has ended. Sign in again.', 401);
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
    const message = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
    throw new ApiError(message || `Request failed (${response.status})`, response.status);
  }
  return (await response.json()) as T;
}
