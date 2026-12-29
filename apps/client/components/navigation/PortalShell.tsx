"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { usePortalNavigation } from './usePortalNavigation';
import { Header } from './Header';
import { MobileSidebar } from './MobileSidebar';
import { SinachiAIWidget } from '../ai/SinachiAIWidget';
import { Flex, Stack, Container, Box } from '@sinachi/ui';
import { useProfileByPersona } from '@/lib/allowed-personas';


/** The portal chrome: sidebar, header and the AI widget around each workspace page. */
export function PortalShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { navGroups, activePersona } = usePortalNavigation();
  const activeProfile = useProfileByPersona(activePersona);
  const isSinachiAiPage = /\/portal\/(?:patient|doctor)\/ai\/?$/.test(pathname);

  return (
    <Flex className="h-screen bg-white dark:bg-background text-foreground overflow-hidden transition-colors duration-300 relative selection:bg-brand-primary/30">
      <Sidebar>
        <Sidebar.Header />
        <Sidebar.Nav>
          {navGroups.map((group) => (
            <Sidebar.Group key={group.title} title={group.title}>
              {group.items.map((item) => (
                <Sidebar.Item key={item.label} {...item} />
              ))}
            </Sidebar.Group>
          ))}
        </Sidebar.Nav>
        <Sidebar.Footer activeProfile={activeProfile} />
      </Sidebar>
      <MobileSidebar />

      <Stack className="flex-1 min-w-0 transition-all duration-300 relative h-screen" gap={0}>
        <Header />
        <Box className="flex-1 overflow-y-auto transition-all duration-500 custom-scrollbar">
          <Container className="p-5 max-w-[1720px]">
            {children}
            {!isSinachiAiPage && <SinachiAIWidget />}
          </Container>
        </Box>
      </Stack>

    </Flex>
  );
}
