"use client";

import React from 'react';
import { Sidebar } from '../../../components/navigation/Sidebar';
import { portalSidebarGroups } from '../../../components/navigation/sidebar-config';
import { Header } from '../../../components/navigation/Header';
import { MobileSidebar } from '../../../components/navigation/MobileSidebar';
import { SinachiAIWidget } from '../../../components/ai/SinachiAIWidget';
import { Flex, Stack, Container } from '@sinachi/ui';


export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Flex className="h-screen bg-background text-foreground overflow-hidden font-sans transition-colors duration-300 relative selection:bg-brand-primary/30">

      <Sidebar>
        <Sidebar.Header />
        <Sidebar.Nav>
          {portalSidebarGroups.map((group) => (
            <Sidebar.Group key={group.title} title={group.title}>
              {group.items.map((item) => (
                <Sidebar.Item key={item.label} {...item} />
              ))}
            </Sidebar.Group>
          ))}
        </Sidebar.Nav>
        <Sidebar.ContextTag label="Patient" />
        <Sidebar.Footer 
          name="Ashley Curtin" 
          email="ashley@sinachi.com" 
          avatarLabel="AC" 
        />
      </Sidebar>
      <MobileSidebar />
      
      <Stack className="flex-1 min-w-0 transition-all duration-700 relative h-screen" gap={0}>
        <Header />
        <div className="flex-1 overflow-y-auto bg-transparent transition-colors duration-300 custom-scrollbar">
          <Container className="p-5 max-w-[1720px] animate-in fade-in zoom-in-95 duration-1000">
            {children}
            <SinachiAIWidget />
          </Container>
        </div>
      </Stack>

      </Flex>
  );
}
