import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Button, Input, Logo } from '@sinachi/ui';
import { routing } from '@/i18n/routing';

type LoginPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string }>;
};

function safeCallbackUrl(callbackUrl: string | undefined, locale: string): string {
  const fallback = `/${locale}/portal/patient`;
  if (!callbackUrl?.startsWith(`/${locale}/`)) return fallback;
  if (callbackUrl.startsWith('//')) return fallback;
  return callbackUrl;
}

export default async function LoginPage({ params, searchParams }: LoginPageProps) {
  const { locale } = await params;
  const { callbackUrl } = await searchParams;

  if (!routing.locales.includes(locale as any)) {
    redirect(`/${routing.defaultLocale}/login`);
  }

  const destination = safeCallbackUrl(callbackUrl, locale);

  async function signIn() {
    'use server';

    const cookieStore = await cookies();
    cookieStore.set('session', 'practice-session', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 8,
    });

    redirect(destination);
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6 py-12">
      <section className="w-full max-w-md rounded-2xl border border-border/20 bg-surface/80 p-8 shadow-premium">
        <div className="mb-8 flex flex-col gap-6">
          <Logo size={40} variant="full" />
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight">Log in to Sinachi</h1>
            <p className="text-sm leading-6 text-text-medium">
              Use the practice profile to continue into the portal.
            </p>
          </div>
        </div>

        <form action={signIn} className="space-y-5">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-text-medium">Email</span>
            <Input
              name="email"
              type="email"
              defaultValue="ashley@sinachi.com"
              autoComplete="email"
              readOnly
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-text-medium">Password</span>
            <Input
              name="password"
              type="password"
              defaultValue="demo1234"
              autoComplete="current-password"
              readOnly
            />
          </label>

          <Button type="submit" className="h-12 w-full rounded-xl">
            Continue to portal
          </Button>
        </form>
      </section>
    </main>
  );
}
