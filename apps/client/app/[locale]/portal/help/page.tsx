import type { Metadata } from 'next';
import { HelpCenter } from '@/components/portal/account/HelpCenter';

export const metadata: Metadata = { title: 'Help center · Sinachi Health' };

/** Help center: FAQ, topics, contact options and ticket form. */
export default function PortalHelpPage() {
  return <HelpCenter />;
}
