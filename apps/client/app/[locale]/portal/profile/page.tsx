import type { Metadata } from 'next';
import { ProfilePage } from '@/components/portal/account/ProfilePage';

export const metadata: Metadata = { title: 'My profile · Sinachi Health' };

export default function PortalProfilePage() {
  return <ProfilePage />;
}
