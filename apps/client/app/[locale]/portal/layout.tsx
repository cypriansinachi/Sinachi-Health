import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { PortalShell } from '@/components/navigation/PortalShell';
import { PortalSessionProvider } from '@/lib/allowed-personas';
import { getPortalUser } from '@/lib/auth/user-context';

/** Resolves the signed-in user on the server and hands their workspaces to the portal chrome. */
export default async function PortalLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await getPortalUser();
  if (!user) redirect(`/${locale}/login`);

  return (
    <PortalSessionProvider
      session={{ name: user.name, email: user.email, allowedPersonas: user.allowedPersonas, profiles: user.profiles }}
    >
      <PortalShell>{children}</PortalShell>
    </PortalSessionProvider>
  );
}
