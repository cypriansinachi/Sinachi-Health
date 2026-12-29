import { Box } from '@sinachi/ui';
import { SidebarContent } from './SidebarContent';

export function Sidebar() {
  return (
    <Box as="aside" className="hidden w-[240px] shrink-0 border-r border-border/60 bg-background md:block">
      <Box className="sticky top-0 h-screen">
        <SidebarContent />
      </Box>
    </Box>
  );
}
