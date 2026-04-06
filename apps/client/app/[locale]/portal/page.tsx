import { redirect } from '@/i18n/routing';

export default async function PortalIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect({ href: '/portal/patient', locale });
}
