import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Box, Button, Flex, Heading, HStack, Input, Logo, Text, VStack } from '@sinachi/ui';
import { Field } from '../components/shared/Field';
import { SignInError, normalizeEmail, signIn, useSessionStore } from '../lib/session';

/** Where to land after signing in: the page that sent you here, if it's one of ours. */
function nextPath(search: string): string {
  const next = new URLSearchParams(search).get('next');
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/login') ? next : '/';
}

export function SignInPage() {
  const session = useSessionStore((s) => s.session);
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign in · Sinachi Health Admin';
  }, []);

  if (session) return <Navigate to={nextPath(location.search)} replace />;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate(nextPath(location.search), { replace: true });
    } catch (err) {
      setError(err instanceof SignInError ? err.message : 'Something went wrong signing in. Try again in a moment.');
      setSubmitting(false);
    }
  }

  return (
    <Flex as="main" align="center" justify="center" px={4} py={12} className="min-h-screen bg-background text-foreground">
      <VStack gap={8} className="w-full max-w-[360px]">
        <HStack gap={2.5}>
          <Logo size={28} variant="icon" aria-hidden />
          <HStack gap={1.5} align="baseline">
            <Text as="span" variant="sm" className="font-semibold text-foreground">
              Sinachi Health
            </Text>
            <Text as="span" variant="xs" className="text-text-muted">
              Admin
            </Text>
          </HStack>
        </HStack>

        <VStack gap={2}>
          <Heading as="h1" size="3">
            Sign in
          </Heading>
          <Text variant="sm" className="text-text-muted">
            The backoffice is for Sinachi staff with an admin account.
          </Text>
        </VStack>

        <VStack asChild gap={5}>
          <form onSubmit={onSubmit} noValidate>
            <Field htmlFor="email" label="Email">
              <Input
                id="email"
                type="email"
                autoComplete="username"
                autoFocus
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setEmail((value) => normalizeEmail(value))}
              />
            </Field>
            <Field htmlFor="password" label="Password">
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>

            {error && (
              <Box role="alert" px={3} py={2.5} className="rounded-lg border border-error/30 bg-error/5">
                <Text variant="sm" className="text-error">
                  {error}
                </Text>
              </Box>
            )}

            <Button type="submit" size="md" className="w-full" disabled={submitting || !email.trim() || !password}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </VStack>

        <Text variant="xs" className="text-text-muted">
          Demo account: admin@sinachi.com · sinachi-demo
        </Text>
      </VStack>
    </Flex>
  );
}
