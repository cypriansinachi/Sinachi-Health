import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Check, Info } from '@phosphor-icons/react/dist/ssr';
import { Button, Flex, Grid, Heading, HStack, Input, Logo, Text, VStack } from '@sinachi/ui';
import { routing } from '@/i18n/routing';
import { gatewaySignIn, SESSION_COOKIE, SESSION_MAX_AGE } from '@/lib/gateway/server';

type LoginPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
};

function safeCallbackUrl(callbackUrl: string | undefined, locale: string): string {
  const fallback = `/${locale}/portal/patient`;
  if (!callbackUrl?.startsWith(`/${locale}/`)) return fallback;
  if (callbackUrl.startsWith('//')) return fallback;
  return callbackUrl;
}

export default async function LoginPage({ params, searchParams }: LoginPageProps) {
  const { locale } = await params;
  const { callbackUrl, error } = await searchParams;

  if (!(routing.locales as readonly string[]).includes(locale)) {
    redirect(`/${routing.defaultLocale}/login`);
  }

  const destination = safeCallbackUrl(callbackUrl, locale);

  async function signIn(formData: FormData) {
    'use server';

    const email = String(formData.get('email') ?? '').trim().replace(/^mailto:/i, '').toLowerCase();
    const password = String(formData.get('password') ?? '');
    const retry = (code: string) => {
      const params = new URLSearchParams({ error: code });
      if (callbackUrl) params.set('callbackUrl', callbackUrl);
      redirect(`/${locale}/login?${params.toString()}`);
    };
    if (!email || !password) retry('missing');

    const result = await gatewaySignIn(email, password);
    if (!result.ok) return retry(result.reason);

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, result.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_MAX_AGE,
    });

    // No explicit destination: open the first workspace this account has.
    const firstWorkspace = result.user.personas[0];
    redirect(callbackUrl || !firstWorkspace ? destination : `/${locale}/portal/${firstWorkspace}`);
  }

  const errorMessage =
    error === 'invalid'
      ? 'That email and password don’t match an account.'
      : error === 'unavailable'
        ? 'Can’t reach the Sinachi server right now. Try again in a moment.'
        : error === 'missing'
          ? 'Enter your email and password.'
          : null;

  return (
    <Grid as="main" cols={{ initial: 1, lg: 2 }} className="min-h-screen bg-background text-foreground">
      <VStack
        justify="between"
        gap={10}
        p={{ initial: 10, xl: 12 }}
        className="hidden border-r border-border/70 bg-surface-muted/50 lg:flex"
      >
        <Link href={`/${locale}`} aria-label="Sinachi Health home" className="inline-flex h-10 w-fit items-center">
          <Logo size={28} variant="full" />
        </Link>
        <VStack gap={6} className="max-w-md">
          <Heading as="h2" size="2" className="text-balance">
            Your records, providers and next steps, together.
          </Heading>
          <VStack as="ul" gap={3}>
            {[
              'Switch between patient and provider workspaces',
              'Book visits and join video consults',
              'Ask Sinachi AI about your results',
            ].map((item) => (
              <HStack as="li" key={item} gap={3}>
                <Check size={16} className="shrink-0 text-text-muted" />
                <Text as="span" variant="sm" className="text-text-medium">
                  {item}
                </Text>
              </HStack>
            ))}
          </VStack>
        </VStack>
        <Text variant="xs" className="text-text-muted">
          Demo build · all patient data is fictional
        </Text>
      </VStack>

      <Flex align="center" justify="center" px={{ initial: 5, sm: 6 }} py={12}>
        <VStack gap={8} className="w-full max-w-sm">
          <VStack gap={6}>
            <Link href={`/${locale}`} aria-label="Sinachi Health home" className="inline-flex h-10 w-fit items-center lg:hidden">
              <Logo size={28} variant="full" />
            </Link>
            <VStack gap={2}>
              <Heading as="h1" size="3">
                Welcome back
              </Heading>
              <Text variant="sm" className="text-text-muted">
                Sign in to continue to your Sinachi portal.
              </Text>
            </VStack>
          </VStack>

          <VStack asChild gap={6}>
            <form action={signIn}>
              <VStack gap={4}>
                <VStack gap={1.5}>
                  <label htmlFor="login-email" className="text-sm font-medium text-foreground">
                    Email
                  </label>
                  <Input id="login-email" name="email" type="email" defaultValue="ashley@sinachi.com" autoComplete="email" required />
                </VStack>
                <VStack gap={1.5}>
                  <label htmlFor="login-password" className="text-sm font-medium text-foreground">
                    Password
                  </label>
                  <Input
                    id="login-password"
                    name="password"
                    type="password"
                    defaultValue="sinachi-demo"
                    autoComplete="current-password"
                    required
                  />
                </VStack>
              </VStack>
              {errorMessage && (
                <Text role="alert" variant="sm" className="rounded-lg border border-error/30 bg-error/5 px-3 py-2 text-error">
                  {errorMessage}
                </Text>
              )}
              <Button type="submit" size="md" className="w-full">
                Continue to portal
              </Button>
            </form>
          </VStack>

          <VStack gap={4}>
            <HStack gap={2} align="start" px={3} py={2.5} className="rounded-lg border border-border/70 bg-surface">
              <Info size={16} className="mt-0.5 shrink-0 text-text-muted" />
              <Text variant="xs" className="leading-relaxed text-text-muted">
                Demo account, pre-filled (password sinachi-demo). It can open all five workspaces.
              </Text>
            </HStack>
            <Text variant="xs" className="text-center text-text-muted">
              Need help? Visit the{' '}
              <Link href={`/${locale}/portal/help`} className="font-medium text-brand-primary hover:underline">
                help centre
              </Link>
              .
            </Text>
          </VStack>
        </VStack>
      </Flex>
    </Grid>
  );
}
