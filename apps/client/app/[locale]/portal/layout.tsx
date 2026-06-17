"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from '../../../components/navigation/Sidebar';
import { usePortalNavigation } from '../../../components/navigation/usePortalNavigation';
import { Header } from '../../../components/navigation/Header';
import { MobileSidebar } from '../../../components/navigation/MobileSidebar';
import { SinachiAIWidget } from '../../../components/ai/SinachiAIWidget';
import { Flex, Stack, Container, Box } from '@sinachi/ui';
import { getProfileByPersona } from '../../../lib/allowed-personas';


export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { contextLabel, navGroups, activePersona } = usePortalNavigation();
  const activeProfile = activePersona ? getProfileByPersona(activePersona) : null;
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
        <Sidebar.ContextTag label={contextLabel} />
        <Sidebar.Footer activeProfile={activeProfile} />
      </Sidebar>
      <MobileSidebar />

      <Stack className="flex-1 min-w-0 transition-all duration-300 relative h-screen" gap={0}>
        <Header />
        <Box className="flex-1 overflow-y-auto transition-all duration-500 custom-scrollbar">
          <Container className="p-5 max-w-[1720px] animate-in fade-in zoom-in-95 duration-1000">
            {children}
            {!isSinachiAiPage && <SinachiAIWidget />}
          </Container>
        </Box>
      </Stack>

    </Flex>
  );
}
