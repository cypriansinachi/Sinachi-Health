"use client";

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from '@phosphor-icons/react';
import { Box, Flex } from '@sinachi/ui';
import { Sidebar } from './Sidebar';
import { portalSidebarGroups } from './sidebar-config';
import { useSidebarStore } from '../../store/sidebarStore';

/**
 * 🧭 Mobile Sidebar Drawer
 * -------------------------
 * A proper slide-in drawer using framer-motion AnimatePresence.
 * Uses @sinachi/ui layout primitives throughout.
 * Wraps content in <Sidebar forcedMobile> which handles context provisioning.
 */
export function MobileSidebar() {
  const { isMobileOpen, setMobileOpen } = useSidebarStore();

  // Prevent body scroll while open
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
          {/* ── Backdrop ── */}
          <motion.div
            key="mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-100 bg-black/50 backdrop-blur-sm lg:hidden"
          />

          {/* ── Drawer Panel ── */}
          <motion.div
            key="mobile-drawer"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed left-0 top-0 bottom-0 z-101 w-[280px] h-full lg:hidden"
          >
            <Box className="relative h-full bg-background border-r border-border shadow-2xl flex flex-col overflow-hidden">

              {/* Close button */}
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

              {/*
                Reuse Sidebar compound in forcedMobile mode.
                forcedMobile=true → activeCollapsed is always false → fully expanded.
                The <aside> from Sidebar root is overridden to fill the motion container.
              */}
              <Sidebar forcedMobile>
                <Sidebar.Header showToggle={false} />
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
            </Box>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
