import { X } from '@phosphor-icons/react';
import { Box, cn } from '@sinachi/ui';
import { SidebarContent } from './SidebarContent';
import { IconButton } from '../shared/IconButton';

/** Slide-over navigation for viewports under `md`. */
export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Box className={cn('fixed inset-0 z-50 md:hidden', !open && 'pointer-events-none')} aria-hidden={!open}>
      <Box
        asChild
        className={cn('absolute inset-0 bg-black/40 transition-opacity duration-200', open ? 'opacity-100' : 'opacity-0')}
      >
        <button type="button" tabIndex={-1} aria-label="Close navigation" onClick={onClose} />
      </Box>
      <Box
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose();
        }}
        className={cn(
          'absolute inset-y-0 left-0 w-[264px] max-w-[85vw] border-r border-border/60 bg-background shadow-xl transition-transform duration-200',
          open ? 'translate-x-0' : 'invisible -translate-x-full',
        )}
      >
        <SidebarContent onNavigate={onClose} />
        <IconButton onClick={onClose} aria-label="Close navigation" className="absolute right-2 top-2.5">
          <X size={18} />
        </IconButton>
      </Box>
    </Box>
  );
}
