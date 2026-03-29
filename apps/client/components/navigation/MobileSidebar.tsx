"use client";

import {
  Dialog,
  DialogContent,
  DialogPortal,
  DialogOverlay
} from '@sinachi/ui';
import { Sidebar } from './Sidebar';
import { useSidebarStore } from '../../store/sidebarStore';
import { X } from '@phosphor-icons/react';

export function MobileSidebar() {
  const { isMobileOpen, setMobileOpen } = useSidebarStore();

  return (
    <Dialog open={isMobileOpen} onOpenChange={setMobileOpen}>
      <DialogPortal>
        <DialogOverlay className="z-[100]" />
        <DialogContent
          className="fixed left-0 top-0 bottom-0 z-[101] w-[280px] h-full p-0 border-r border-border bg-background shadow-2xl transition-transform duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:rounded-none"
        >
          <div className="relative h-full flex flex-col">
            {/* Close Button Override for better positioning in sidebar */}
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-4 z-[110] p-2 rounded-xl bg-surface/50 border border-border text-text-muted hover:text-brand-primary transition-all"
            >
              <X size={18} weight="bold" />
            </button>

            {/* We reuse the Sidebar content but force it to be expanded and visible */}
            <div className="flex-1 overflow-hidden [&>aside]:flex [&>aside]:w-full [&>aside]:h-full [&>aside]:border-none [&>aside]:bg-transparent">
              <Sidebar forcedMobile children={undefined} />
            </div>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
