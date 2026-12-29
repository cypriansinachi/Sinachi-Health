import type { Metadata } from 'next';
import { SettingsPage } from '@/components/portal/account/SettingsPage';

export const metadata: Metadata = { title: 'Settings · Sinachi Health' };

export default function PortalSettingsPage() {
  return <SettingsPage />;
}
