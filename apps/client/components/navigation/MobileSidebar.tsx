"use client";

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from '@phosphor-icons/react';
import { Box, Flex } from '@sinachi/ui';
import { Sidebar } from './Sidebar';
import { usePortalNavigation } from './usePortalNavigation';
import { useSidebarStore } from '../../store/sidebarStore';
import { getProfileByPersona } from '../../lib/allowed-personas';

export function MobileSidebar() {
  const { isMobileOpen, setMobileOpen } = useSidebarStore();
  const { contextLabel, navGroups, activePersona } = usePortalNavigation();
  const activeProfile = activePersona ? getProfileByPersona(activePersona) : null;

  React.useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMobileOpen]);

  return (
    <AnimatePresence>
      {isMobileOpen && (
        <>
          <motion.div
            key="mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-100 bg-black/50 backdrop-blur-sm lg:hidden"
          />

          <motion.div
            key="mobile-drawer"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed left-0 top-0 bottom-0 z-101 w-[280px] h-full lg:hidden"
          >
            <Box className="relative h-full bg-background border-r border-border shadow-2xl flex flex-col overflow-hidden">
              <Flex
                align="center"
                justify="center"
                className="absolute right-3 top-3 z-110 w-9 h-9 rounded-xl bg-surface/50 border border-border text-text-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-all cursor-pointer"
                as="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
              >
                <X size={18} weight="bold" />
              </Flex>

              <Sidebar forcedMobile>
                <Sidebar.Header showToggle={false} />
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
            </Box>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
