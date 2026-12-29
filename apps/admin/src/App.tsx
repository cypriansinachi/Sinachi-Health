import { useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { Box, Button, Flex, Spinner, Text, VStack } from '@sinachi/ui';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { MobileNav } from './components/layout/MobileNav';
import { NAV_ITEMS } from './components/layout/nav-config';
import { ModalManager } from './components/modals/ModalManager';
import { useSection } from './lib/params';
import { useSessionStore } from './lib/session';
import { useAdminStore } from './store/adminStore';
import { ErrorToast } from './components/shared/ErrorToast';
import { SignInPage } from './pages/SignIn';
import { OverviewSection } from './sections/Overview';
import { VerificationsSection } from './sections/Verifications';
import { ProvidersSection } from './sections/Providers';
import { PatientsSection } from './sections/Patients';
import { TransactionsSection } from './sections/Transactions';
import { SystemSection } from './sections/System';
import { SettingsSection } from './sections/Settings';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<SignInPage />} />
      <Route element={<RequireAdmin />}>
        <Route element={<AdminShell />}>
          <Route index element={<OverviewSection />} />
          {/* Detail views are child paths so they deep-link and close with Back. ModalManager draws them. */}
          <Route path="verifications" element={<VerificationsSection />}>
            <Route path=":applicationId" element={null} />
          </Route>
          <Route path="providers" element={<ProvidersSection />}>
            <Route path=":providerId" element={null} />
          </Route>
          <Route path="patients" element={<PatientsSection />} />
          <Route path="transactions" element={<TransactionsSection />} />
          <Route path="system" element={<SystemSection />} />
          <Route path="settings" element={<SettingsSection />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

/** Every backoffice page needs an admin session; otherwise go to sign-in and come back after. */
function RequireAdmin() {
  const session = useSessionStore((s) => s.session);
  const location = useLocation();
  useEffect(() => {
    if (!session) useAdminStore.getState().reset();
  }, [session]);
  if (!session) {
    const next = location.pathname + location.search;
    return <Navigate to={next === '/' ? '/login' : `/login?next=${encodeURIComponent(next)}`} replace />;
  }
  return <Outlet />;
}

function AdminShell() {
  const section = useSection();
  const [navOpen, setNavOpen] = useState(false);
  const status = useAdminStore((s) => s.status);
  const loadError = useAdminStore((s) => s.error);
  const load = useAdminStore((s) => s.load);

  useEffect(() => {
    if (useAdminStore.getState().status === 'idle') void load();
  }, [load]);

  useEffect(() => {
    const label = NAV_ITEMS.find((item) => item.id === section)?.label ?? 'Admin';
    document.title = `${label} · Sinachi Health Admin`;
  }, [section]);

  return (
    <Flex className="min-h-screen bg-background font-sans text-foreground">
      <Sidebar />
      <MobileNav open={navOpen} onClose={() => setNavOpen(false)} />
      <VStack gap={0} className="min-w-0 flex-1">
        <Header onOpenNav={() => setNavOpen(true)} />
        <Box as="main" px={{ initial: 4, md: 6, lg: 8 }} py={{ initial: 6, lg: 8 }} className="min-w-0 flex-1">
          {status === 'ready' ? (
            <Outlet />
          ) : status === 'error' ? (
            <VStack gap={3} align="center" py={20} className="text-center">
              <Text variant="sm" className="font-medium text-foreground">
                Couldn’t load the backoffice
              </Text>
              <Text variant="sm" className="max-w-sm text-text-muted">
                {loadError}
              </Text>
              <Button variant="outline" size="sm" onClick={() => void load()}>
                Try again
              </Button>
            </VStack>
          ) : (
            <Flex align="center" justify="center" gap={2} py={20} className="text-text-muted" role="status">
              <Spinner size={16} />
              <Text as="span" variant="sm">
                Loading…
              </Text>
            </Flex>
          )}
        </Box>
      </VStack>
      {status === 'ready' && <ModalManager />}
      <ErrorToast />
    </Flex>
  );
}
