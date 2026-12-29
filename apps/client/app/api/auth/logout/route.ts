import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

/** Ends the portal session. Sinachi AI tokens are cleared client-side alongside it. */
export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
  return NextResponse.json({ ok: true });
}
