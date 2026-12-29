"use client";

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from '@phosphor-icons/react';
import { Box } from '@sinachi/ui';
import { Sidebar } from './Sidebar';
import { usePortalNavigation } from './usePortalNavigation';
import { useSidebarStore } from '../../store/sidebarStore';
import { useProfileByPersona } from '../../lib/allowed-personas';

export function MobileSidebar() {
  const { isMobileOpen, setMobileOpen } = useSidebarStore();
  const { navGroups, activePersona } = usePortalNavigation();
  const activeProfile = useProfileByPersona(activePersona);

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
            className="fixed inset-0 z-100 bg-slate-950/40 lg:hidden"
          />

          <motion.div
            key="mobile-drawer"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed left-0 top-0 bottom-0 z-101 w-[280px] h-full lg:hidden"
          >
            <Box className="relative flex h-full flex-col overflow-hidden border-r border-border bg-background shadow-premium">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="absolute right-3 top-3 z-110 inline-flex size-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                <X size={18} />
              </button>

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
                <Sidebar.Footer activeProfile={activeProfile} />
              </Sidebar>
            </Box>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
